# 대본 쓰는 법 (ink)

대사·선택지·분기는 `story/ko/epN.ink` 에 있다. 고치고 새로고침하면 바로 반영된다. 따로 빌드하지 않는다.

장면 하나는 두 곳에 같은 이름으로 있다.

| 파일 | 담는 것 |
| --- | --- |
| `story/ko/epN.ink` | 줄(대사·지문·소리), 선택지, 어디로 가는지 |
| `data/epN.json` | 폰 연출: 종류, 시각, 배터리, 벨, 알림, 녹취, 둘러보기 조건 |

문자 내용, 녹취 문구, 알림 글은 아직 `locales/ko/*.json` 에 있다. 대사를 고쳤는데 녹취(`rec`)에도 같은 말이 있으면 거기도 고친다.

## 모양

```ink
=== peek ===
문이 한 뼘 열린다. 빛이 발등에 닿는다.
멀리서 사이렌이 가까워진다. # sound # sfx: siren # need: asked112
man: …없네. # voice: ep1_in_none
+ [움직이지 않는다 # tap] -> mute
```

- `=== 이름 ===` 장면 하나.
- 그냥 쓴 줄은 지문. `man: …` 처럼 쓰면 그 사람의 대사(`man`, `woman`, `harin`, `mom`, `cop`, `me`, `team`, `officer`, `shop`). 이름은 `locales/ko/names.json` 의 `who.<이름>`.
- `+ [선택지 문구] -> 다음장면`. **태그는 대괄호 안에** 쓴다.
- 선택지가 없는 장면은 `-> DONE` 으로 끝낸다.
- `//` 는 주석.

## 줄 태그

| 태그 | 뜻 |
| --- | --- |
| `# sound` | 들리는 소리 |
| `# caption` | 시간·장소 머리글 (첫 줄만) |
| `# voice: ID` | 음성 파일. 문구를 바꾸면 새 ID 를 쓴다 |
| `# sfx: 이름` | 효과음 (`assets/sfx/이름.wav`) |
| `# need: a, b` / `# not: a` | 플래그가 다 있을 때만 / 하나도 없을 때만 |

## 선택지 태그

| 태그 | 뜻 |
| --- | --- |
| `# tap` | 버튼 없이 화면을 눌러 넘긴다 |
| `# say` | 고른 말이 내 말풍선으로 남는다 |
| `# auto` | 상대가 끊으면 저절로 넘어간다 |
| `# leave` `# linger` | 대화창을 닫으면 / 잠시 보고 있으면 |
| `# f: probed` | 플래그를 세운다 |
| `# once: looked` | 그 플래그가 있으면 숨긴다 |
| `# need:` `# not:` | 줄과 같다 |
| `# reply: mom` `# silent` | 그 대화창의 답장 버튼 / 글을 보내지 않는 답장 |
| `# open: settings` `# except: sms, calls` | 그 앱을 누르면 |
| `# toggle: loc` | 설정 스위치를 누르면 |
| `# code: 1121` `# thread: p112` | 번호를 맞게 치면 |
| `# watch` | 영상을 다 틀면 |
| `# hangup: ring.police` `# dur: 0:19` `# label: hangup.declined` | 통화 종료 화면 |

## 새 장면

1. ink 에 `=== 이름 ===` 을 쓰고 어느 선택지에서 `-> 이름` 으로 잇는다.
2. `data/epN.json` 의 `nodes` 에 같은 이름으로 `{ "type": "scene", "time": "2026-11-14T16:55", "batt": 20 }` 를 넣는다.
3. `node tools/validate.mjs && node tools/walkthrough.mjs`

## 도윤이 먼저 거는 전화 (`story/ko/dial.ink`)

본편과 같은 문법이다. 다른 점만:

- 장면은 `data/dial.json` 의 `nodes` 에 `{ "type": "scene", "call": true, "peer": "contact.team" }` 로 둔다. 시각·배터리·알림은 쓰지 않는다(걸 때의 것이 그대로다).
- 누구에게 언제 걸면 어느 장면인지는 같은 파일의 `book` 에 쓴다.
- 통화를 끝내는 선택지는 `-> dl_end` 이고 `# hangup:` 이 필요하다. `# f: heard_…` 를 달고 `book` 항목의 `not` 에 같은 플래그를 적으면 두 번째부터는 받지 않는다.
- 모든 통화는 조건 없는 선택지만으로도 끝낼 수 있어야 한다(validate.mjs 가 검사).
- 도윤의 줄(`me`)에는 `# voice` 를 달지 않는다. 다른 사람의 목소리는 아직 안 만들었다.

## 쓰지 않는 ink 기능

`{조건}`, `VAR`, `~`, 선택지 없이 다른 장면으로 넘어가는 `->`. 게임은 불러올 때 장면을 한 번씩 읽기 때문에 이 기능들은 그때 값으로 굳는다. 쓰면 오류로 알려 준다. 조건은 `# need:` / `# not:` 태그로 쓴다.

라이브러리: inkjs 2.4.0 (MIT), `src/vendor/inkjs/`.
