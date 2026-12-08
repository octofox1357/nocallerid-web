# 사진 출처

얼굴은 모두 AI 로 만든 가상 인물이다. 로고·상호·실제 주소가 보이는 사진은 쓰지 않는다.

| 파일 | 장면 | 출처 | 가공 |
|---|---|---|---|
| river.jpg | 한강공원 | 기존 `couple_selfie.jpg` (AI) | 위아래 여백을 잘라냄 |
| hotteok.jpg | 망원시장 호떡 | Higgsfield | 간판과 손에 든 폰이 안 보이게 자름 |
| bridge.jpg | 파주 철교 셀카 | Higgsfield | 비율 맞춤 |
| umbrella.jpg | 우산 하나 | Higgsfield (2차: 간판 없는 골목) | 비율 맞춤 |
| kiss.jpg | 첫 키스 | Higgsfield | 비율 맞춤 |
| gift.jpg | 선물 상자를 안고 우는 나 | Higgsfield (2차: 상표 있는 물건 제거) | 비율 맞춤 |
| ../harin_selfie.jpg | 임시 폰 배경화면 (벚꽃길의 웃는 하린) | Higgsfield | 크기 맞춤 |
| cake.jpg | 생일 케이크 | https://unsplash.com/photos/qSPxjNn7Uy8 (Duncan Kidd, Unsplash License) | 자름 |

Higgsfield: Nano Banana Pro, 1K, 3:4, 2026-12-08, Lite 요금제. 기준 이미지는 계정에 있던 한강 커플 사진.
생성 8회에 16 크레딧 사용(갤러리 5장과 재생성 2회, 배경화면 1장), 추가 구매 없음. 원본은 iOS 저장소의 `build/photo_raw/web/` (git 제외).

공통 프롬프트: "Use the exact same faces as the people in the reference image (the woman keeps the small mole under
her eye). Ignore the plain colour bars of the reference. Candid amateur smartphone snapshot taken in Korea, natural
imperfect light, slight grain, realistic skin, not a studio photo. Subject centered, fills the whole frame. No text,
no logos, no watermark, no readable signs." 장면별 문장을 이 앞에 붙였다.

## 영상

`assets/video/cam_{door,entry,living}` 은 iOS판 DoorView 클립(`dv_e2_door_keypad`, `dv_e3_door_open`, `dv_door_walk_in`)을 H.264 로 변환한 것이다. 얼굴·간판·주소가 보이지 않는다.
