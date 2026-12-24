# 정지석 — Software Engineer

https://100bee.github.io/

## 소개 프로젝트

- [ITPT](https://github.com/CSInterviewProject/ITPT_PUBLIC): 음성 답변과 AI 피드백을 연결한 CS 면접 연습
- [Lawg](https://github.com/100bee/lawg): 게임·커뮤니티 온라인 사건 법령 안내 (개발 중)
- [claude-code-mods](https://github.com/100bee/claude-code-mods): Claude Code CLI용 mod 모음(사이드바, 채팅 테마 등)
- [GazeSignal API](https://github.com/100bee/gaze-signal-api): 로컬 웹캠 분석과 REST·WebSocket 이벤트
- [Chronote](https://github.com/100bee/Chronote): 관심사 기반 AI 매칭과 실시간 채팅

프로젝트 설명은 2026-09-09 공개 README 기준입니다. Lawg 이미지는 저장소의 리포트 화면 시안입니다. 기존 소개·학력·연락처와 Chronote UI 데모를 유지합니다. ITPT는 서비스 서버 운영을 마쳐 모든 디자인에서 `itpt-demo/`의 데모로 연결합니다.

## 디자인

같은 내용을 일곱 가지 디자인으로 보여 줍니다. 첫 화면(`/`)은 책장이고 기본 디자인은 Gravity(`/gravity/`)입니다. 각 디자인의 Design 메뉴에서 서로 오갈 수 있습니다(Gravity는 상단 `Design` 버튼과 설정 패널, Particle은 오른쪽 위, Teamwork는 상단 메뉴, Shard는 유리 내비와 섹션 메뉴의 `Design`, 386은 메뉴바의 `Design`이나 `F10`, 98은 바탕 화면의 `디자인 바꾸기`와 시작 메뉴, no css는 맨 위 `디자인:` 줄).

- `/` — **책장**: 무채색 책장에서 디자인을 책으로 골라 펼친 뒤 그 디자인으로 읽습니다. 책은 모두 일반 링크라 JavaScript 없이도 각 디자인으로 이동합니다. 파일 하나(`index.html`)로 동작하고, 책 안의 미리보기 이미지는 `library/previews/`에 있습니다(디자인 첫 화면이 바뀌면 다시 캡처).
- `/gravity/` — **Gravity** (기본 디자인): Three.js 중력 씬(구슬이 모이고 → 떨어지고 → `</>` 모양으로 조립되고 → 화면 밖으로 날아감) 뒤에 프로젝트·이력·연락처
- `/particle/` — **Particle**: 검은 배경의 WebGL2 파티클을 커서가 유체처럼 흩트리고, 섹션마다 파티클 형태가 바뀝니다. 파일 하나(`particle/index.html`)로 동작하며 빌드가 필요 없습니다.
- `/teamwork/` — **Teamwork**: 이전 포트폴리오 디자인(흰 배경, 궤도선). PM·Developer·Reviewer·Designer·QA·Intern 커서가 함께 페이지를 조립합니다. 예전 이름은 Orbit이었고 `/orbit/`은 이 주소로 이동합니다.
- `/shard/` — **Shard**: 화면 전체가 두꺼운 유리 조각으로 갈라져 있고, 큰 조각에 소개를, 나머지 다섯 조각에 프로젝트를 새깁니다(가로 화면은 위 둘·아래 셋, 세로 화면은 둘·넓은 하나·둘). 유리 뒤에는 페이지 배경과 같은 점 격자와 빛이 깔려 있어, 조각이 그것을 굴절시킵니다(면은 서리 낀 유리, 가장자리는 렌즈처럼 휘고 RGB가 갈라짐). 포인터를 따라 유리 뒤의 빛과 테두리 하이라이트가 움직입니다. 조각이나 메뉴를 누르면 유리가 깨지면서 해당 섹션으로 넘어가고(`#about` `#work` `#journey` `#contact` `#itpt` `#lawg` `#gaze` `#chronote`), 프로젝트마다 배경·맡은 역할·동작 흐름·구현·설계 근거·한계를 각 저장소 문서(ITPT 결과 보고서, Lawg·GazeSignal·Chronote README와 docs) 기준으로 자세히 적었습니다. 파일 하나(`shard/index.html`)로 동작하며 빌드가 필요 없고, Three.js 0.169는 jsDelivr에서 불러옵니다. WebGL2가 없거나 `prefers-reduced-motion`이면 같은 배치의 정적 화면을 보여 줍니다.
- `/386/` — **386**: Bootstrap 386 풍의 도스 텍스트 모드. 파란 화면에 CGA 16색, 이중선 테두리와 검은 그림자가 있는 회색 창으로 소개·프로젝트·이력·연락처를 보여 줍니다. 세션마다 처음 한 번 BIOS 부팅 화면이 뜨고(아무 키나 누르거나 탭하면 건너뜀), 첫 화면 제목이 한 글자씩 타이핑되며, 창마다 스크롤로 보일 때 위에서부터 그려집니다. 메뉴바의 빨간 글자(A·W·J·C·D)나 `F1`–`F4`·`F10`으로 섹션과 Design 창을 엽니다. Design 창에서 화면 색(파랑·남색·검정)과 CRT 주사선 효과를 고르면 `localStorage`에 저장됩니다. 글꼴은 VT323(Google Fonts)과 갈무리(Galmuri, jsDelivr). 파일 하나(`386/index.html`)로 동작하며 빌드가 필요 없고, JavaScript가 없거나 `prefers-reduced-motion`이면 부팅 화면과 애니메이션 없이 바로 보여 줍니다.
- `/98/` — **98**: 90년대 데스크톱 OS(JISEOK 98)처럼 섹션마다 창이 열립니다. 청록 바탕 화면의 아이콘·시작 메뉴로 환영 창(소개), 내 소개 등록 정보(기술 스택·접근 방식 탭), 프로젝트 폴더와 프로젝트별 창, 메모장(걸어온 길), 새 메시지(연락하기), 디스플레이 등록 정보(디자인 바꾸기)를 열고, 창은 끌어서 옮기거나 최소화·최대화할 수 있습니다. 주소의 `#about` `#work` `#journey` `#contact` `#design` `#itpt` `#lawg` `#gaze` `#chronote`로 해당 창을 바로 엽니다. 세션마다 처음 한 번 짧은 부팅 화면이 뜨고(클릭하거나 아무 키나 누르면 건너뜀), 화면 폭 720px 이하에서는 창이 화면 폭에 맞춰 열립니다. 글꼴은 갈무리(Galmuri, jsDelivr)이고 막히면 굴림·돋움으로 대체합니다. Windows 로고·이름과 원래 아이콘은 쓰지 않고 아이콘을 직접 그렸습니다. 파일 하나(`98/index.html`)로 동작하며 빌드가 필요 없고, JavaScript가 없으면 창이 차례로 놓인 일반 페이지로, `prefers-reduced-motion`이면 부팅 화면 없이 보여 줍니다.
- `/nocss/` — **no css**: HTML만 쓴 디자인. `<style>`, `style=""`, 스타일시트, JavaScript 없이 브라우저 기본 모양과 HTML 속성(`table border` 등)만으로 소개·프로젝트·이력·연락처를 보여 줍니다. 파일 하나(`nocss/index.html`)로 동작합니다.
- `/library/` — 예전 책장 주소. `/`로 이동합니다.
- `/v1/`, `/orbit/`, `/v3/` — 예전 주소. 앞의 둘은 `/teamwork/`, `/v3/`은 `/particle/`로 이동합니다.

Gravity 외의 디자인은 검색 노출을 막고(`noindex`) 기본 주소를 canonical로 둡니다. 모든 디자인과 책장에는 링크 미리보기용 Open Graph 태그가 있고, 대표 이미지는 `library/previews/`의 각 디자인 캡처입니다(책장은 Gravity 캡처).
- `/christmas/` — ASCII 크리스마스 트리 토이 프로젝트. 파일 하나(`christmas/index.html`)로 동작하며 빌드 과정이 필요 없습니다. 방명록은 Supabase `wishes` 테이블에 저장돼 모든 방문자가 함께 보고(글쓴이는 자기 글만 삭제 가능, `#admin`으로 로그인한 관리자는 모든 글 삭제 가능), 12월 25일 0시에는 10초 카운트다운과 점등식이 열리고 그날 하루 금색 선물이 놓입니다(`?xmas=1`로 미리 보기). DB를 새로 만들 때는 `christmas/supabase/schema.sql`을, 커피 이벤트 응모(2026-12-26까지)는 `raffle.sql`을 SQL Editor에서 실행합니다. 페이지에 넣은 DejaVu Sans Mono 폰트의 라이선스는 `christmas/FONT-LICENSE.txt`에 있습니다.

## 실행과 배포 준비

- `npm run dev`: http://127.0.0.1:4173
- `npm run build`: 내용 해시가 붙은 CSS·JS를 `assets/`에 생성하고 각 페이지(`gravity/index.html`, `teamwork/index.html`)의 참조를 갱신한 뒤, 동일한 공개 파일을 `dist/`에 복사합니다.
- GitHub Pages는 기존처럼 `main` 브랜치의 루트에서 배포합니다.
- 별도 의존성 설치 없이 Python 3와 Node.js 18 이상을 사용합니다. Three.js는 unpkg CDN에서 불러옵니다.

## 수정할 소스

Gravity (`gravity/`, 소스는 루트)
- `gravity/index.html`: 본문
- `gravity.css`: 전체 스타일
- `gravity.js`: 스크롤 진행도, 스무스 스크롤, WebGL 씬·물리, 팔레트 설정 패널

Teamwork (`teamwork/`)
- `teamwork/index.html`, `teamwork/portfolio.css`, `teamwork/navigation.js`, `teamwork/hero.css`, `teamwork/hero-motion.js`, `teamwork/cursor-build.css`, `teamwork/cursor-build.js`

Particle (`particle/`)
- `particle/index.html`: 본문·스타일·WebGL 코드가 모두 이 파일 안에 있습니다.

Shard (`shard/`)
- `shard/index.html`: 본문·스타일·WebGL 코드가 모두 이 파일 안에 있습니다. 프로젝트 상세 내용은 이 파일의 `#defs` 섹션에 있습니다.

386 (`386/`)
- `386/index.html`: 본문·스타일·스크립트가 모두 이 파일 안에 있습니다.

98 (`98/`)
- `98/index.html`: 본문·스타일·창 관리 코드가 모두 이 파일 안에 있습니다.
no css (`nocss/`)
- `nocss/index.html`: 본문. 스타일과 스크립트를 넣지 않는 것이 이 디자인의 규칙입니다.

공통
- `itpt-demo/`, `chronote-demo/`: 여러 디자인이 함께 쓰는 로고·영상과 UI 데모
- `itpt-demo/`의 `index.html`·`assets/`·`favicon.png`: ITPT 저장소 `client`에서 `npm run build:demo`로 만든 `build/demo/`를 복사한 결과물입니다. 서버 없이 질문 seed와 예시 기록으로 동작합니다. 다시 만들 때는 `itpt-demo/assets/`를 지운 뒤 복사합니다.

CSS·JS를 바꾼 뒤에는 반드시 `npm run build`를 실행하고, 갱신된 HTML과 생성된 해시 파일을 함께 반영합니다. 같은 파일명으로 다른 내용이 캐시되는 것을 방지하기 위한 구성입니다. 이전 해시 파일과 루트의 `styles.css`, `script.js`는 이전 HTML을 캐시한 방문자의 화면을 위해 유지합니다.

모바일(터치·좁은 화면)에서 Gravity 씬은 가벼운 설정으로 돕니다: 구 세그먼트를 줄이고 그림자와 유리 투과 패스를 끄며 픽셀 비율을 1.5로 제한합니다. `#scene`은 `100lvh` 높이라 주소창이 접히거나 펴져도 캔버스 크기가 바뀌지 않고, 물리는 화면 주사율과 무관하게 초당 60스텝으로 계산합니다. 터치에서는 탭한 자리에서 구슬이 밀려납니다.

JavaScript나 WebGL이 없어도(또는 CDN이 막혀도) 7초 뒤 씬 없이 본문·링크·구현 내용 펼치기를 사용할 수 있습니다. `prefers-reduced-motion` 환경에서는 스무스 스크롤과 등장 애니메이션을 끕니다.
