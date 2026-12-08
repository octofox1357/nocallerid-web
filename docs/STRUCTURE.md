# webproto 구조 (iOS 이식용 메모)
- data/epN.json: 장면 그래프. 노드 type = scene | fail | end | episodeEnd. 문구는 key 만 가진다(locales/<lang>/*.json).
- 장면 줄 kind = narr | sys | say(who, v=음성 ID). 선택지 {k,to,once?,need?,f?}. 선택지에 정답·실패 암시 문구 금지(validate.mjs 가 검사).
- 실패 연쇄: 2~3 단계 scene(선택지 2개, 둘 다 같은 다음 단계) → type=fail(how/why/back).
- 통화 녹취: 장면의 rec {id, contact, head, lines[], missed}. lines[] 는 {k, who?}: who 는 me(나) 또는 peer(상대), 말이 아닌 줄은 생략. 녹취와 연락처(장면의 contacts[], rec.contact)는 저장하지 않고 방문한 장면에서 계산하므로 장면 ID 는 에피소드끼리 겹치면 안 된다.
- 음성: assets/voice/ko/<v>.mp3. 감정 지시 data/voice_direction.json, 화자-보이스 data/voice_cast.json.
- 시간제한 없음: 코드에 타이머 금지(validate.mjs 검사, 시계 표시만 예외).
- tools: validate.mjs(규칙 검사 + docs/LINES.md 생성), walkthrough.mjs(tools/winning_paths.json 정답 경로 재생), gen_voice.py(Mac에서 실행), convert_textgame.mjs(일회용 변환기; 이후 data/ep1.json 은 직접 수정본이라 다시 돌리지 말 것).
- 미리보기: file:// 로 열 때 fetch 가 막히므로 로컬 서버(python3 -m http.server) 또는 호스팅 필요.
