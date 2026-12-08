# webproto 구조 (iOS 이식용 메모)
- src/engine: 게임 규칙(DOM 없음)과 저장. src/phone: 폰 껍데기(ui.js 조립, router, call=통화 중 화면, overlays, clock, dom). src/apps: 앱별 화면(home, calls, contacts, settings, vmail, photos, web, homeeye, scene=앱 속 장면 공통, appview=장면 앱·빈 화면). 모듈끼리는 ui.js 의 ctx 로만 주고받는다.
- 화면 문구는 locales/<lang>/*.json 에만 둔다. index.html 의 고정 문구는 data-i18n 속성.
- data/epN.json: 장면 그래프. 노드 type = scene | fail | end | episodeEnd. 문구는 key 만 가진다(locales/<lang>/*.json).
- 화면은 장면 종류가 정한다: ring=수신 화면, call:true=통화 화면, app:{id}=그 앱 화면, 나머지=이야기 화면.
- 폰 조작은 홈에서 앱을 눌러 시작한다: 선택지 open:"<앱>". 갈 앱이 하나면 아이콘을 강조하고 안내, 둘 이상이면 안내하지 않는다.
- 앱 화면의 선택지 모양: toggle(설정 스위치, app.done=이미 바꾼 항목), tile(사진), code(HomeEye 키패드), 없으면 목록 행.
- 버튼은 항상 문구를 보여 준다. 입 밖에 낸 말만 say:true (말풍선). 통화가 끝나는 선택지는 hangup 필수.
- 장면마다 time(이야기 속 시각 YYYY-MM-DDTHH:MM)·batt(배터리 %). 선택: charging, noloc, air(상태바), notify{app,text}(알림 배너). 대사 줄의 sfx(assets/sfx/<이름>.wav)는 그 줄 차례에 음성과 이어서 난다.
- 폰 겉모양: src/phone 의 icons(직접 그린 SVG), statusbar, notify, gestures(밀기), callpanel(통화 버튼). 효과음·진동은 src/audio/sfx.js (설정 앱에서 끔).
- 스타일: src/styles 의 tokens(폰별 색), shell, call, apps.
- 사진은 assets/img/photos/*.jpg (3:4, 출처는 docs/PHOTO_CREDITS.md). 격자에 촬영일을 넣지 않는다(비밀번호 단서).
- 통화 장면의 peer 는 화면에 뜨는 상대 이름(발신 표시). 없으면 화자 이름.
- **도윤의 목소리는 어디에서도 나오지 않는다**(통화와 음성사서함 모두 자막만). `who: "me"` 줄에는 v 를 넣지 않고, 목소리도 만들지 않는다(validate.mjs 가 검사).
- 폰 화면이 보여 줄 수 있는 일(벨, 끊김, 거절, 연결 실패, 알림, 스위치 상태)은 지문으로 쓰지 않고 화면으로 보여 준다.
- 버튼은 고를 것이 있거나 입으로 하는 말에만. 선택지 플래그: open(그 앱을 직접 누른다), leave(앱에서 나가면), tap(이야기 화면을 누르면), auto(통화가 끝나면 자동). 장면의 remoteEnd 는 상대가 말을 마치면 끊는다.
- 장면 줄 kind 는 아래 "줄 종류" 다섯 가지뿐이다. 선택지 {k,to,once?,need?,f?,open?,toggle?,tile?,code?,say?,hangup?}. 선택지에 정답·실패 암시 문구 금지(validate.mjs 가 검사).
- 실패 연쇄: 2~3 단계 scene(선택지 2개, 둘 다 같은 다음 단계) → type=fail(how/why/back).
- 통화 녹취: 장면의 rec {id, contact, head, lines[], missed}. lines[] 는 {k, who?}: who 는 me(나) 또는 peer(상대), 말이 아닌 줄은 생략. 녹취와 연락처(장면의 contacts[], rec.contact)는 저장하지 않고 방문한 장면에서 계산하므로 장면 ID 는 에피소드끼리 겹치면 안 된다.
- 음성: assets/voice/ko/<v>.mp3. 감정 지시 data/voice_direction.json, 화자-보이스 data/voice_cast.json.
- 시간제한 없음: 코드에 타이머 금지(validate.mjs 검사). setInterval 은 src/phone/clock.js(시계·통화 시간)와 src/audio/audio.js(벨 진동)만 예외.
- tools: validate.mjs(규칙 검사 + docs/LINES.md 생성), walkthrough.mjs(tools/winning_paths.json 정답 경로 재생), gen_voice.py(Mac에서 실행), convert_textgame.mjs(일회용 변환기; 이후 data/ep1.json 은 직접 수정본이라 다시 돌리지 말 것).
- 미리보기: file:// 로 열 때 fetch 가 막히므로 로컬 서버(python3 tools/serve.py) 또는 호스팅 필요.

## 줄 종류

종류마다 화면 모양이 하나다. 글의 뜻으로 고르고, 정답·실패 경로에 따라 달리 고르지 않는다. validate.mjs 가 검사한다.

지문(`narr`)은 화면과 소리로 알 수 없는 사실만 짧게 쓴다. 해석·결론·감상은 쓰지 않는다(추리는 플레이어의 몫). 지문 없이 앱만 기다리는 장면은 홈 화면에서 진행한다.

| kind | 뜻 | 모양 | 조건 |
| --- | --- | --- | --- |
| `caption` | 시간·장소 ("10분 뒤.") | 작은 머리글 | 장면의 첫 줄만 |
| `sound` | 들리는 소리 그 자체 ("딩동.") | `[ 대괄호 ]` | sfx 는 선택 |
| `narr` | 도윤이 보고 느끼고 생각한 것 | 이야기·수신 화면은 명조 기울임, 앱은 작은 회색 | |
| `say` | 누가 한 말. "목소리: …" 같은 지문으로 쓰지 않는다 | 통화·앱은 말풍선, 이야기 화면은 이름 + 따옴표 | `who` 필수, `v` 는 음성이 있을 때 |
| `screen` | 폰 화면에 적힌 글 (검색 기록, 메모, 앱 안내) | 앱의 안내 상자 | `app` 장면만 |
