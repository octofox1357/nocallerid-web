# 1화 플레이테스트 반영 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 1화의 전화 순서·현관 장면·침입 장면·실패 엔딩을 플레이테스트 피드백대로 고친다.

**Architecture:** 장면 그래프(`data/ep1.json`)를 바꾸고, 엔진에는 "플레이어가 폰을 쓰다 홈으로 나오면 다음 일이 온다"는 조건과 진동 모드만 더한다. 타이머는 쓰지 않는다.

**Spec:** 2026-12-10 대화에서 사용자가 승인한 수정안 표 (아래 Global Constraints 에 옮김).

## Global Constraints

- 타이머 금지(`validate.mjs` 검사). 시간은 플레이어의 행동으로 잰다.
- 지문은 화면·소리로 알 수 없는 사실만. 도윤의 대사에는 음성을 넣지 않는다.
- 문구가 바뀐 음성은 새 ID.
- 흐름: 어머니 설득 → 둘러보기 → 가짜 하린 → 둘러보기 → 가짜 경찰 → (수리점 번호) → 초인종 → 진동 설정할 틈 → 전화 → "밖이에요" → 무엇을 할지 선택 → 숨기 → 침입 → 나감.
- 가짜 하린: "도윤아, 나야. 길게 못 해. 엄마한테 괜한 말 하지 마. 나 잘 지내. 부탁이야." / 질문은 "너 평소에 나 뭐라고 불렀어?"
- 후쿠오카: "후쿠오카까지만 확인돼요. 본인이 아무한테도 알리지 말아 달라고 하셨거든요."
- "사람 의심이 많으시네", "가장 먼 방", "아래에서 기다릴지도", 캐리어는 삭제.
- 실패: 폰 초기화 화면 대신 "폰을 넘김 → 3개월 뒤 → 어머니 문자 → 하린은 찾지 못했다".
- 6화가 쓰는 "문 앞에서 번호 두 번 틀리던 소리"는 그대로 둔다.

## Review Focus

- 둘러보기 구간에서 이미 모든 항목을 열어 본 플레이어도 다음 전화를 받아야 한다 (다시 여는 것도 센다).
- 진동으로 바꾸지 않아 실패한 뒤 되돌아가면 다시 바꿀 기회가 있어야 한다.
- 실패 후 되돌아가면 그 뒤의 문자·플래그가 지워져야 한다 (`to`/`alt` 로 이어진 장면 포함).
- 없어진 장면에 저장돼 있던 플레이어가 흰 화면을 보지 않아야 한다.
- 심장 소리가 장면을 벗어나면 멈춰야 한다.

---

### Task 1: 엔진

**Files:** `src/engine/engine.js`, `tools/validate.mjs`, `tools/walkthrough.mjs`, `src/phone/ui.js`

**Interfaces (Produces):**
- `until: { more: n, leave?: app }` + `to` + `alt?: [{need, to}]` : 이 장면에서 항목을 n개 연 뒤(또는 `leave` 앱을) 홈으로 나오면 넘어간다.
- `game.leaveApp(appId)`, `game.s.flags.vibrate`, `walkthrough` 걸음 `{leave}`, `{vibrate: true}`.

- [ ] 구현 후 `node tools/validate.mjs` 오류 0

### Task 2: 진동 모드·심장 소리·실패 엔딩 화면

**Files:** `src/apps/settings.js`, `src/audio/audio.js`, `src/phone/overlays.js`, `src/phone/call.js`, `src/styles/*.css`, `tools/make_sfx.py`, `locales/ko/ui.json`

**Interfaces (Produces):** 장면 필드 `heart: 1|2|3`, 실패 장면 필드 `lost: <문구 키>`, 효과음 `vibrate`, `siren`, `heart1..3`.

- [ ] `python3 tools/make_sfx.py` 로 파일 생성

### Task 3: 장면 그래프와 문구

**Files:** `data/ep1.json`, `locales/ko/ep1.json`, `locales/ko/ep2.json`, `data/phone.json`, `tools/winning_paths.json`

- [ ] `node tools/validate.mjs && node tools/walkthrough.mjs` 1~6화 통과

### Task 4: 음성, 문서, 화면 확인

**Files:** `data/voice_direction.json`, `assets/voice/`, `docs/STRUCTURE.md`, `docs/STORY_EP1.md`

- [ ] 새 음성 생성, 안 쓰는 음성 삭제
- [ ] 브라우저에서 정답 경로와 실패 갈래를 실제로 눌러 확인
