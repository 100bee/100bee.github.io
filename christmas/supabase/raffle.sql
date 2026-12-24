-- 크리스마스 방명록 커피 기프티콘 추첨 (2026-12-26 밤 12시 마감, 27일 추첨, 3명)
-- 지금 쓰는 방명록 프로젝트의 SQL Editor에서 한 번 실행한다. 기존 글과 함수는 바꾸지 않는다.
-- 이 파일은 공개되므로 연락처나 비밀 키를 적지 않는다.

begin;

-- 연락처는 누구나 읽는 wishes와 떼어 둔다. API로는 아무도 읽을 수 없고 대시보드에서만 보인다.
create table public.raffle_entries (
  wish_id    text primary key references public.wishes (id) on delete cascade,   -- 글을 떼면 응모도 취소
  contact    text not null unique,                                               -- 한 연락처는 한 번만
  created_at timestamptz not null default now()
);
alter table public.raffle_entries enable row level security;
revoke all on public.raffle_entries from public, anon, authenticated;

-- 글쓰기와 응모를 한 번에 한다. 횟수 제한, 차단, 금칙어 검토는 submit_wish가 그대로 맡는다.
create function public.submit_wish_raffle(
  p_id text, p_name text, p_text text, p_token uuid,
  p_ornament text, p_color text, p_a real, p_v real, p_contact text
) returns text
language plpgsql security definer set search_path = ''
as $$
declare
  v_contact text := lower(trim(coalesce(p_contact, '')));
  v_status  text;
begin
  if now() >= timestamptz '2026-12-27 00:00+09' then
    raise exception 'raffle_closed';
  end if;
  if position('@' in v_contact) = 0 then
    v_contact := regexp_replace(v_contact, '[ .-]', '', 'g');
  end if;
  if char_length(v_contact) > 100
     or v_contact !~ '^([^\s@]+@[^\s@]+\.[^\s@]{2,}|01[016789][0-9]{7,8})$' then
    raise exception 'bad_contact';
  end if;

  v_status := public.submit_wish(p_id => p_id, p_name => p_name, p_text => p_text, p_token => p_token,
    p_ornament => p_ornament, p_color => p_color, p_a => p_a, p_v => p_v);
  insert into public.raffle_entries (wish_id, contact) values (p_id, v_contact)
    on conflict (contact) do update set wish_id = excluded.wish_id;   -- 또 쓰면 새 글로 옮긴다
  return v_status;
end;
$$;
revoke all on function public.submit_wish_raffle(text, text, text, uuid, text, text, real, real, text)
  from public, anon, authenticated;
grant execute on function public.submit_wish_raffle(text, text, text, uuid, text, text, real, real, text)
  to anon, authenticated;

commit;

-- ---------------------------------------------------------------- 27일: 추첨
-- 실행할 때마다 결과가 바뀌므로 한 번만 실행하고 결과를 저장한다. 검토 대기 글은 빠진다.
-- select w.name, w.text, r.contact
-- from public.raffle_entries r join public.wishes w on w.id = r.wish_id
-- where w.status = 'approved' order by random() limit 3;

-- ---------------------------------------------------------------- 31일까지: 연락처 삭제 (방문자에게 약속한 내용)
-- drop function public.submit_wish_raffle(text, text, text, uuid, text, text, real, real, text);
-- drop table public.raffle_entries;
