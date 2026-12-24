-- 100bee.github.io/christmas 방명록 DB
-- 새 Supabase 프로젝트의 SQL Editor에 전체를 붙여 넣고 한 번 실행한다.
-- 관리자 등록은 맨 아래 주석을 따른다. 이 파일은 공개되므로 이메일이나 비밀 키를 적지 않는다.

begin;

-- ---------------------------------------------------------------- 테이블

create table public.wishes (
  id          text primary key check (id ~ '^[a-z0-9]{6,32}$'),
  name        text not null default '' check (char_length(name) <= 12),
  text        text not null check (char_length(text) between 1 and 80),
  created_at  timestamptz not null default now(),
  ornament    text not null default 'ball'
              check (ornament in ('ball', 'star', 'heart', 'bell', 'cane', 'snow', 'gift', 'ginger', 'sock')),
  color       text not null default 'red'
              check (color in ('red', 'gold', 'blue', 'green', 'purple', 'silver')),
  pos_a       float8 check (pos_a between 0 and 6.2832),
  pos_v       float8 check (pos_v between 0 and 1),
  status      text not null check (status in ('approved', 'pending')),
  flag        text not null default '',
  ip          text not null,
  owner_token uuid not null,
  check ((pos_a is null) = (pos_v is null))
);
create index on public.wishes (created_at desc);
create index on public.wishes (ip);

-- 작성 횟수 제한용. 글을 지워도 횟수가 남도록 wishes와 따로 두고, 하루가 지나면 지운다.
create table public.post_log (
  ip text not null,
  at timestamptz not null default now()
);
create index on public.post_log (at);

create table public.blocked_ips (
  ip         text primary key,
  created_at timestamptz not null default now(),
  posts      jsonb not null default '[]'     -- 차단할 때 그 IP가 남겨 둔 글
);

create table public.banned_words (word text primary key);   -- 소문자로. Table Editor에서 추가·삭제
insert into public.banned_words values
  ('시발'), ('씨발'), ('ㅅㅂ'), ('ㅆㅂ'), ('병신'), ('ㅂㅅ'), ('개새끼'), ('지랄'), ('좆'), ('존나'),
  ('미친년'), ('미친놈'), ('느금마'), ('니애미'), ('창녀'), ('섹스'),
  ('카지노'), ('바카라'), ('토토사이트'), ('fuck'), ('shit'), ('bitch');

create table public.admins (user_id uuid primary key references auth.users on delete cascade);

-- ---------------------------------------------------------------- 권한
-- 방문자는 승인된 글의 공개 열만 읽는다. 쓰기와 관리는 모두 아래 함수로만 한다.

alter table public.wishes       enable row level security;
alter table public.post_log     enable row level security;
alter table public.blocked_ips  enable row level security;
alter table public.banned_words enable row level security;
alter table public.admins       enable row level security;

revoke all on public.wishes, public.post_log, public.blocked_ips, public.banned_words, public.admins
  from public, anon, authenticated;
grant select (id, name, text, created_at, ornament, color, pos_a, pos_v)
  on public.wishes to anon, authenticated;
create policy "approved wishes are public" on public.wishes
  for select to anon, authenticated using (status = 'approved');

-- ---------------------------------------------------------------- 방문자 함수

create function public.submit_wish(
  p_id text, p_name text, p_text text, p_token uuid,
  p_ornament text, p_color text, p_a float8, p_v float8
) returns text
language plpgsql security definer set search_path = ''
as $$
declare
  h      json := nullif(current_setting('request.headers', true), '')::json;
  -- cf-connecting-ip는 Cloudflare가 덮어써서 방문자가 꾸밀 수 없다. x-forwarded-for는 꾸밀 수 있어 예비로만 쓴다.
  v_ip   text := coalesce(nullif(h ->> 'cf-connecting-ip', ''),
                          nullif(trim(split_part(h ->> 'x-forwarded-for', ',', 1)), ''), 'unknown');
  v_name text := trim(regexp_replace(normalize(coalesce(p_name, '')), '\s+', ' ', 'g'));
  v_text text := trim(regexp_replace(normalize(coalesce(p_text, '')), '\s+', ' ', 'g'));
  v_all  text := lower(v_name || ' ' || v_text);
  v_word text;
  v_flag text := '';
begin
  perform pg_advisory_xact_lock(20261224);   -- 동시에 보내서 횟수 제한을 피하지 못하게 한 줄로 세운다

  if exists (select from public.blocked_ips b where b.ip = v_ip) then
    raise exception 'blocked';
  end if;

  delete from public.post_log where at < now() - interval '1 day';
  if v_ip <> 'unknown' then
    if exists (select from public.post_log l where l.ip = v_ip and l.at > now() - interval '30 seconds') then
      raise exception 'too_fast';
    end if;
    if (select count(*) from public.post_log l where l.ip = v_ip) >= 20 then
      raise exception 'daily_limit';
    end if;
  end if;
  if (select count(*) from public.post_log l where l.at > now() - interval '1 minute') >= 30 then
    raise exception 'busy';
  end if;

  -- 글자 사이에 숫자나 기호를 끼운 것도 잡는다. 띄어쓰기는 남겨서 '다시 발견' 같은 말은 걸리지 않는다.
  select b.word into v_word from public.banned_words b
    where position(b.word in regexp_replace(v_all, '[^a-z가-힣ㄱ-ㅎㅏ-ㅣ ]', '', 'g')) > 0 limit 1;
  if v_word is not null then
    v_flag := '금칙어(' || v_word || ')';
  elsif v_all ~ '(://|www\.|[a-z0-9가-힣-]\.(com|net|org|kr|io|me|co|gg|ly|xyz|shop|site|info|link|app|dev|tv)($|[^a-z]))' then
    v_flag := '링크';
  end if;

  insert into public.wishes (id, name, text, ornament, color, pos_a, pos_v, status, flag, ip, owner_token)
  values (p_id, v_name, v_text, p_ornament, p_color, p_a, p_v,
          case when v_flag = '' then 'approved' else 'pending' end, v_flag, v_ip, p_token);
  insert into public.post_log (ip) values (v_ip);

  return case when v_flag = '' then 'approved' else 'pending' end;
end;
$$;

create function public.delete_wish(p_id text, p_token uuid) returns void
language sql security definer set search_path = ''
as $$ delete from public.wishes where id = p_id and owner_token = p_token $$;

-- ---------------------------------------------------------------- 관리자 함수

create function public.assert_admin() returns void
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not exists (select from public.admins a where a.user_id = auth.uid()) then
    raise exception 'not_admin' using errcode = '42501';
  end if;
end;
$$;

create function public.admin_wishes() returns table (
  id text, name text, text text, created_at timestamptz, ornament text, color text,
  pos_a float8, pos_v float8, status text, flag text, ip text, blocked boolean)
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform public.assert_admin();
  return query
    select w.id, w.name, w.text, w.created_at, w.ornament, w.color, w.pos_a, w.pos_v, w.status, w.flag, w.ip,
           exists (select from public.blocked_ips b where b.ip = w.ip)
    from public.wishes w order by w.created_at desc;
end;
$$;

create function public.admin_approve(p_id text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.assert_admin();
  update public.wishes set status = 'approved' where id = p_id;
end;
$$;

create function public.admin_delete(p_id text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.assert_admin();
  delete from public.wishes where id = p_id;
end;
$$;

create function public.admin_block_ip(p_ip text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.assert_admin();
  insert into public.blocked_ips (ip, posts)
  select p_ip, coalesce(jsonb_agg(jsonb_build_object('name', w.name, 'text', w.text, 'flag', w.flag,
                        'status', w.status, 'at', w.created_at) order by w.created_at desc), '[]')
  from public.wishes w where w.ip = p_ip
  on conflict (ip) do nothing;
  delete from public.wishes where ip = p_ip and status = 'pending';
end;
$$;

create function public.admin_unblock_ip(p_ip text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.assert_admin();
  delete from public.blocked_ips where ip = p_ip;
end;
$$;

create function public.admin_blocked_ips() returns table (ip text, created_at timestamptz, posts jsonb)
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform public.assert_admin();
  return query select b.ip, b.created_at, b.posts from public.blocked_ips b order by b.created_at desc;
end;
$$;

-- 함수는 기본으로 누구나 실행할 수 있어서, 모두 거둔 뒤 필요한 쪽에만 준다.
revoke all on function
  public.submit_wish(text, text, text, uuid, text, text, float8, float8), public.delete_wish(text, uuid),
  public.assert_admin(), public.admin_wishes(), public.admin_approve(text), public.admin_delete(text),
  public.admin_block_ip(text), public.admin_unblock_ip(text), public.admin_blocked_ips()
  from public, anon, authenticated;
grant execute on function
  public.submit_wish(text, text, text, uuid, text, text, float8, float8), public.delete_wish(text, uuid)
  to anon, authenticated;
grant execute on function
  public.admin_wishes(), public.admin_approve(text), public.admin_delete(text),
  public.admin_block_ip(text), public.admin_unblock_ip(text), public.admin_blocked_ips()
  to authenticated;

commit;

-- ---------------------------------------------------------------- 관리자 등록
-- 1. Authentication > Users > Add user로 계정을 만든다(Auto Confirm User 켜기).
-- 2. 아래 줄의 이메일을 바꿔 SQL Editor에서 따로 실행한다.
-- insert into public.admins select id from auth.users where email = 'YOUR_ADMIN_EMAIL';
