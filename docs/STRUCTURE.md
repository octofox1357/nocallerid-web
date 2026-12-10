# webproto 구조 (iOS 이식용 메모)

## 게임 규칙 네 가지

1. **폰은 늘 차 있다.** 앱 내용은 `data/phone.json` 에 있고 장면과 상관없이 언제든 열린다. 빈 앱을 두지 않는다.
2. **글은 폰 안에만.** 설명 지문을 쓰지 않는다. 폰 밖 장면은 소리·목소리·선택으로 보여 준다.
3. **추리는 입력으로.** 결론이 적힌 버튼을 두지 않는다. 번호를 치거나, 항목을 길게 눌러 보낸다. 맞든 틀리든 조작은 같고 상대의 답만 다르다. 문제는 "누가 한 말과 어긋나는 기록 하나 찾기"이고, 정답에 쓰는 기록은 전부 폰 안에 있어야 한다. 상대는 틀린 것에도 자기가 본 대로 답한다.
4. **한 화의 리듬:** 사건 → 조사 → 추리 → 위기 → 다음 화 갈고리.

## 폰 데이터와 조사 장면

- `data/phone.json`: 폰(temp, doyun)마다 apps, contacts, vmail, photos, web, memo, calls, threads. 항목 ID 는 전체에서 겹치지 않는다. 문구는 `locales/<lang>/phone.json`.
- 통화 기록의 `after` 도 문자처럼 그 장면을 본 뒤에 보인다. 음성 없는 사서함 항목의 `sfx` 는 글로 볼 때 난다.
- 실패에서 되돌아가면 그 갈래의 방문 기록·문자·녹취는 지워진다. 이야기 효과음은 `python3 tools/make_sfx.py` 로 만든다.
- 장면의 `post: [{thread,k,need?}]` 는 처음 들어갈 때 그 대화에 상대의 말을 쌓는다(`need` 의 플래그가 다 있을 때만). 문자의 `after` 는 그 장면을 본 뒤에 보인다.
- `type: "explore"`: 폰을 자유롭게 보는 장면. 나가는 방법은 셋 중 하나다. (아래 "폰 두 대"의 `until.item` 도 있다.)
  - `until: {vmail, other, any, read?}` + `to`: 음성 메시지와 다른 항목을 그만큼 열거나, 무엇이든 any 개를 열면 넘어간다. `read` 의 대화는 그 전에 꼭 열어 봐야 한다. 보던 화면과 소리는 그대로다.
  - `until: {more: n, leave?: 앱}` + `to`: 이 장면에서 항목을 n개 연 뒤(다시 열어도 센다) **홈으로 나올 때** 넘어간다. `leave` 앱에서 나와도 넘어간다. 타이머 없이 "잠시 뒤"를 만드는 방법이다. `alt: [{need, to}]` 는 조건이 맞으면 `to` 대신 간다.
  - `soundTile: true` (`until.leave` 와 함께): 벨소리 모드인 동안 홈에 "진동으로" 버튼이 뜬다. 누르면 진동으로 바뀌고 `leave` 앱에서 나온 것처럼 곧바로 넘어간다.
  - `ask: {thread, accept[], to, yes, no[{ids|app,k}], other, hints[], f}`: 상대가 증거를 묻는다. 통화 항목 ID 는 `rec_<녹취 id>`.
  - 선택지 `reply`(대화창 답장) 또는 `code`(번호 입력).
- 선택지 `open: "*"` 는 따로 적지 않은 모든 앱이다. `except` 에 적은 앱은 빼서, 눌러도 장면이 넘어가지 않고 그냥 열린다.
- 첫 `ask` 에서 아직 아무것도 보낸 적이 없으면 화면 아래 `#coach` 띠가 길게 누르기를 알려 준다. 어떤 항목이 맞는지는 알려 주지 않는다.
- 시간·타이머 없이 길게 누르기를 만들려고 CSS 애니메이션이 끝나는 것을 쓴다(`src/phone/gestures.js`).

## 폰 두 대와 먼저 거는 전화 (1~2화)

`engine.js` 의 `FREE_EPS` 에 든 화에서만 된다.

- **바꿔 들기:** 둘러보는 장면이면 홈의 버튼(`#switch`)으로 언제든 바꾼다. 장면에 `busy: true` 를 달면 안 된다(숨기 직전처럼 급한 장면). 통화 중에도 없다.
- 장면이 벌어지는 폰을 들고 있을 때만(`game.onStage()`) 이야기가 넘어간다. 다른 폰에서는 마음껏 뒤져도 진행되지 않는다. 예외는 장면이 기다리는 `until.item` 하나다.
- `until: {item, hold: true}`: 그 항목을 열자마자 넘어가지 않고, 읽고 **앱을 나갈 때** 넘어간다(다른 폰의 문자를 읽는 중에 벨이 울리지 않게).
- 알림 `notify.phone` 이 지금 폰과 다르면 배너에 "내 폰"/"하린 폰"이 붙고, 누르면 폰을 바꿔 그 대화를 연다.
- 폰 항목의 `trashed: <장면 id>`: 그 장면을 본 뒤 사진첩 "최근 삭제"로 옮겨 간다(사라지는 것은 `gone`). 지워진 것은 이렇게 어디로 갔는지 보여 준다.
- **먼저 거는 전화:** 연락처와 문자 대화의 📞 버튼. `data/dial.json` 의 `book[상대]` 를 위에서부터 보고, 조건(`phone`, `after`, `before`, `need`, `not`)이 처음 맞는 항목의 `to`(통화 장면)나 `fail`(화면에 뜨는 문구 키)을 쓴다. 맞는 게 없으면 "받지 않음", 비행기 모드면 "비행기 모드라 걸 수 없음".
- 거는 전화는 장면 위에 **겹친다**(`s.dial`). `s.node` 는 그대로라서 끊으면 있던 자리로 돌아오고, 통화 중에 새로고침해도 저장이 깨지지 않는다. 안 걸어도 이야기는 끝까지 간다(walkthrough.mjs 가 검사).
- 건 기록은 `s.dialed` 에 남아 통화 기록에 "발신"으로 보인다. 임시 폰으로 걸면 설정의 연결 기록에도 남고 `flags.called_temp` 가 선다. 실패로 되돌아가면 지워지는 구간에서 건 전화도 함께 지워진다.
- 연락처는 `"id"` 또는 `{id, after?, need?}`(나중에 생기는 연락처). 대화의 `sets` 는 그 대화를 열면 서는 플래그, `dial` 은 대화창의 📞 이 거는 상대(없으면 대화 ID).

## 구조

- src/engine: 게임 규칙(DOM 없음)과 저장. src/phone: 폰 껍데기(ui.js 조립, router, call=통화 중 화면, overlays, clock, dom). src/apps: 앱별 화면(home, calls, contacts, settings, vmail, photos, web, memo, messages, homeeye). src/phone/share.js: 길게 눌러 보내기. 모듈끼리는 ui.js 의 ctx 로만 주고받는다.
- 대본(장면의 줄·선택지·분기)은 story/<lang>/epN.ink (쓰는 법: docs/INK.md). 그 밖의 화면 문구(문자·녹취·알림·UI)는 locales/<lang>/*.json. index.html 의 고정 문구는 data-i18n 속성.
- data/epN.json: 장면의 폰 연출. 노드 type = scene | explore | fail | end | episodeEnd. src/story/ink.js 가 불러올 때 같은 이름의 ink 장면에서 lines·choices 를 끼워 넣어, 엔진은 예전과 같은 장면 그래프를 본다(이 문서의 "선택지 …" 설명은 ink 태그로 쓴다).
- 화면은 장면 종류가 정한다: ring=수신 화면, call:true=통화 화면, app:{id}=그 앱 화면, explore=폰(홈), 나머지=이야기 화면.
- 폰 조작은 홈에서 앱을 눌러 시작한다: 선택지 open:"<앱>". 갈 앱이 하나면 아이콘을 강조하고 안내, 둘 이상이면 안내하지 않는다.
- 앱 장면(app)에서 할 일을 남기고 홈으로 나오면 그 앱 아이콘을 바로 강조한다.
- 막혔을 때: 새로 본 것 없이 홈에 3번 돌아오면 `game.stuckTarget` 의 앱 아이콘을 강조한다. 글로 설명하지 않는다.
- 앱 화면의 선택지 모양: toggle(설정 스위치, app.done=이미 바꾼 항목, app.free=이야기와 상관없이 켜고 끌 수 있는 항목), code(HomeEye 키패드), reply(문자 답장), watch(장면의 clips 를 다 틀면).
- 저장 영상: 장면의 clips [{id,name,at,sfx?}] → assets/video/<id>.mp4 + .jpg (H.264, 무음). 카메라 이름·시각은 앱이 영상 위에 그린다. 한 번 틀면 본 것으로 저장한다(watched). 다 틀었으면 앱을 나갈 때도 다음으로 간다(끝까지 안 봐도 막히지 않는다). 안 튼 영상에는 빨간 점. 영상은 서버에 있어서 장면에 `wifi` 가 있을 때만 섬네일이 보이고 재생된다(watch 선택지도 이때만).
- 장면의 `wifi`: 비행기 모드(`air`)를 켠 채 와이파이만 다시 켠 상태. 알림의 `pin` 은 앱을 보는 중에도 남는다.
- 버튼은 항상 문구를 보여 준다. 입 밖에 낸 말만 say:true (말풍선). 통화가 끝나는 선택지는 hangup 필수.
- 장면마다 time(이야기 속 시각 YYYY-MM-DDTHH:MM)·batt(배터리 %). 선택: charging, noloc, air(상태바), notify{app,text,need?}(알림 배너, need 의 플래그가 다 있을 때만). 대사 줄의 sfx(assets/sfx/<이름>.wav)는 그 줄 차례에 음성과 이어서 난다.
- 폰 겉모양: src/phone 의 icons(직접 그린 SVG), statusbar, notify, gestures(밀기), callpanel(통화 버튼). 효과음·진동은 src/audio/sfx.js (설정 앱에서 끔).
- 스타일: src/styles 의 tokens(폰별 색), shell, call, apps.
- 사진은 assets/img/photos/*.jpg (3:4, 출처는 docs/PHOTO_CREDITS.md). 격자에는 날짜·설명을 넣지 않는다(촬영일이 비밀번호 단서).
- 통화 장면의 peer 는 화면에 뜨는 상대 이름(발신 표시). 없으면 화자 이름.
- **도윤의 목소리는 음성사서함 `vm_me`(하린에게 남긴 메시지) 한 건에서만 난다.** 통화와 장면의 `who: "me"` 줄에는 v 를 넣지 않고 목소리도 만들지 않는다(validate.mjs 가 검사). 2026-12-09 사용자가 이 한 건만 예외로 허용.
- 폰 화면이 보여 줄 수 있는 일(벨, 끊김, 거절, 연결 실패, 알림, 스위치 상태)은 지문으로 쓰지 않고 화면으로 보여 준다.
- 버튼은 고를 것이 있거나 입으로 하는 말에만. 선택지 플래그: open(그 앱을 직접 누른다), leave(앱에서 나가면), linger(leave 와 함께: 대화창을 보고 있으면 5초 뒤 저절로), tap(이야기 화면을 누르면), auto(통화가 끝나면 자동). 장면의 remoteEnd 는 상대가 말을 마치면 끊는다.
- 다음 화: `episodeEnd.next` 가 있으면 끝 화면에 "2화로" 가 생기고 `game.beginEpisode(ep)` 로 이어 간다. 폰의 기록(`seen`·`log`·`flags`·`watched`)은 그대로고 `ep` 만 바뀐다. 장면 ID 는 화끼리 겹치지 않으므로 `#n:<장면>` 은 `enterAny` 가 화를 찾는다.
- `ask.routes: [{ids?|any, f?, to}]`: 무엇을 보내느냐로 갈린다(마지막은 `any`). 상대의 답은 가는 장면의 `post` 가 쌓는다. 선택지 `reply` 에 `silent: true` 를 달면 내 말을 대화에 쌓지 않는다(답하지 않는 선택). `until.item`: 그 항목 하나를 열면 넘어간다(그 장면에 처음 들어올 때 앞서 열어 본 기록은 비우므로, 새로 열어야 한다). 도윤의 폰(`phone: "doyun"`)에서는 장면이 기다리는 `until.item` 만 열어 본 것으로 센다.
- 선택지·`post`·폰 항목에도 `need`/`not` 이 된다. 폰 항목은 `after`(그 장면을 본 뒤)·`gone`(본 뒤 사라짐)도 쓴다. 설정 앱의 "최근 연결 기록" 은 폰 데이터의 `conn`(같은 조건)이고, 상대가 볼 수 있는 기록을 글 경고 없이 보여 준다.
- 선택지 `f` 는 플래그 하나 또는 배열. 선택지 `code` 에 `thread`(대화 ID)를 달면 그 대화창 아래에 키패드가 나오고(자릿수는 `code` 길이) 목록에 없는 번호는 그냥 틀린 입력이다(5화 건물 지목). `thread` 가 없으면 HomeEye 의 비밀번호다. 같은 `code` 의 선택지를 `not` 으로 둘 나누면 처음 맞힌 것과 틀린 뒤 맞힌 것을 가를 수 있다(먼저 보이는 쪽이 이긴다).
- 문구 키는 그 화의 접두어(`epN.`)만 쓴다. 다른 화와 같은 말이라도 키를 복사해 둔다(앞 화 문구를 고쳐도 뒤 화가 말없이 바뀌지 않게).
- 장면 줄·녹취 줄은 `need`/`not`(플래그 배열)으로 조건부로 보인다. 읽는 곳은 `game.linesOf(n)` 하나뿐이다(대사·cue·녹취·벨 화면). 플래그는 어떤 선택지의 `f` 로 세워져야 한다(validate.mjs 가 검사). 실패로 되돌아가면 지워지는 구간으로 들어가는 선택지의 `f` 는 함께 지워진다. `episodeEnd` 의 `tally: [{k, seen:<장면 id>} | {k, watch:[영상 id…]}]` 는 끝 화면에 "눈썰미 N / M" 결산을 그린다(저장하는 값 없음: `s.seen`, `s.watched` 에서 계산).
- 보존: 폰 항목과 대화 속 문자의 `gone`(그 장면을 본 뒤 사라짐, 배열 가능)에 `keep: <플래그>` 를 달면 그 플래그가 있을 때(폰 밖으로 보내 둔 것) 사라지지 않는다. 사서함 항목의 `dead: true` 는 지워진 메시지의 자리표시(재생·보내기 없음, 안 읽은 수에도 안 센다). `ask.routes` 항목에도 `need`/`not` 이 된다. routes 가 `any` 로 끝나지 않으면 맞지 않는 보내기는 `no`/`other`/`hints` 로 되묻는다(`ask.other` 필요). 결산 항목은 `{k, flag}` 도 된다. 알림 `notify` 도 `need`/`not`. 장면 `stopped`(HomeEye 의 "녹화 꺼짐" 안내를 바꾸는 문구 키)와 `episodeEnd.nextLabel`(다음 화 버튼 문구 키).
- 장면 줄 kind 는 아래 "줄 종류" 다섯 가지뿐이다. 선택지 {k,to,once?,need?,f?,open?,toggle?,code?,reply?,say?,hangup?}. 선택지에 정답·실패 암시 문구 금지(validate.mjs 가 검사).
- 실패 연쇄: 2~3 단계 scene(눌러 넘김, 수신 화면은 거절·받기) → type=fail(back). 실패 화면은 무엇을 잃었는지(`lost` 문구) → "3개월 뒤" → 어머니의 문자 → "하린은 찾지 못했다". 무엇을 골라도 같은 결과인 선택지는 어디에도 두지 않는다.
- 통화 녹취: 장면의 rec {id, contact, head, lines[], missed}. lines[] 는 {k, who?}: who 는 me(나) 또는 peer(상대), 말이 아닌 줄은 생략. 녹취는 저장하지 않고 방문한 장면에서 계산하므로(rec.contact 는 발신 표시 이름일 뿐, 연락처 목록은 phone.json 뿐) 장면 ID 는 에피소드끼리 겹치면 안 된다.
- 음성: assets/voice/ko/<v>.mp3. 감정 지시 data/voice_direction.json, 화자-보이스 data/voice_cast.json.
- 설정 앱의 소리 모드(벨소리/진동)는 언제든 바꿀 수 있고 `flags.vibrate` 에 남는다. 임시 폰의 수신 화면은 진동이면 벨소리 대신 진동음을 낸다.
- 장면의 `heart: 1|2|3`: 심장 소리가 반복되고 화면 가장자리가 붉게 뛴다(숫자가 클수록 빠르다). 값이 없는 장면에서 멎는다.
- 시간제한 없음: 코드에 타이머 금지(validate.mjs 검사). setInterval 은 src/phone/clock.js(시계·통화 시간)와 src/audio/audio.js(벨 진동)만 예외.
- tools: validate.mjs(규칙 검사 + docs/LINES.md 생성), walkthrough.mjs(tools/winning_paths.json 정답 경로 재생), gen_voice.py(Mac에서 실행), convert_textgame.mjs(일회용 변환기; 이후 data/ep1.json 은 직접 수정본이라 다시 돌리지 말 것).
- 미리보기: file:// 로 열 때 fetch 가 막히므로 로컬 서버(python3 tools/serve.py) 또는 호스팅 필요.

## 줄 종류

종류마다 화면 모양이 하나다. 글의 뜻으로 고르고, 정답·실패 경로에 따라 달리 고르지 않는다. validate.mjs 가 검사한다.

지문(`narr`)은 화면과 소리로 알 수 없는 사실만 짧게 쓴다. 해석·결론·감상은 쓰지 않는다. 지문 없이 앱만 기다리는 장면은 홈 화면에서 진행한다.

| kind | 뜻 | 모양 | 조건 |
| --- | --- | --- | --- |
| `caption` | 시간·장소 ("10분 뒤.") | 작은 머리글 | 장면의 첫 줄만 |
| `sound` | 들리는 소리 그 자체 ("딩동.") | `[ 대괄호 ]` | sfx 는 선택 |
| `narr` | 도윤이 본 것 | 이야기·수신 화면의 곧은 명조(한글에는 진짜 이탤릭이 없어 기울이지 않는다) | |
| `say` | 누가 한 말. "목소리: …" 같은 지문으로 쓰지 않는다 | 통화는 말풍선, 이야기 화면은 이름 + 따옴표 | `who` 필수, `v` 는 음성이 있을 때 |
