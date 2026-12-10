// 2화 대본. 쓰는 법: docs/INK.md
// 장면의 시각·벨·알림 같은 폰 연출은 data/ep2.json 의 같은 이름에 있다.

=== e2_reply ===
+ [답장하지 않고 폰을 내려놓는다 # reply: jp # silent] -> e2_sn

=== e2_su ===
+ [대화창을 닫는다 # leave # linger # f: sent] -> e2_mom

=== e2_sb ===
+ [대화창을 닫는다 # leave # linger # f: sent] -> e2_mom

=== e2_so ===
+ [대화창을 닫는다 # leave # linger # f: sent] -> e2_mom

=== e2_sn ===
+ [대화창을 닫는다 # leave # linger] -> e2_mom

=== e2_mom ===
+ [어머니, 그 사람은 경찰이 아니에요. 하린이 폰은 제 손에 있고, 저는 지금 어디 있는지도 알아요. # reply: mom # f: mom_full] -> e2_m1
+ [어머니, 그 사람한테 아직 아무 말도 하지 마세요. 폰은 제가 직접 가져다 드린다고만 하세요. # reply: mom # f: mom_half] -> e2_m2
+ [저한테 맡겨 주세요. 어머니는 아무것도 안 하셔도 돼요. # reply: mom # f: mom_none] -> e2_m3

=== e2_m1 ===
+ [대화창을 닫는다 # leave # linger] -> e2_team

=== e2_m2 ===
+ [대화창을 닫는다 # leave # linger] -> e2_team

=== e2_m3 ===
+ [대화창을 닫는다 # leave # linger] -> e2_team

// 낮에 못 적은 것을 저녁에 말한다. 약속보다 구체적으로 닫고, 바로 다음 물음을 연다.
=== e2_team ===
+ [받는다] -> e2_team_call
+ [받지 않는다 # hangup: contact.team # label: hangup.declined] -> e2_team_dec

=== e2_team_call ===
team: 낮에 문자로 못 적은 거요. 10월 4일 밤 11시쯤, 제가 하린 씨 집 앞에 갔었어요.
team: 계단 센서등이 켜져 있었고, 안에서 남자가 통화를 하고 있었어요. "네, 지금 정리하는 중이에요." 그러더라고요.
team: …도윤 씨 아니었어요?
+ [저 아니에요. 그날 거기 안 갔어요. # say] -> e2_team_no
+ [그 시간에 거긴 왜 가셨어요? # say] -> e2_team_why

=== e2_team_no ===
team: 아니라고요? 그럼 그 시간에 누가..
team: 아니, 제가 잘못 들었을 수도 있어요. TV였을지도 모르고.
team: 이 얘기, 경찰한테 할 거면 제 이름은 빼 주세요.
+ [통화가 끝난다 # hangup: contact.team # dur: 1:12 # auto] -> e2_ring

=== e2_team_why ===
team: …추천서요. 일본 쪽 회사에 낼 거. 제가 몰래 써 줬어요. 회사에서 알면 저도 끝이에요.
team: 벨을 누르려는데 남자 목소리가 나서, 우편함에 넣지도 못하고 그냥 왔어요.
team: 이 얘기, 경찰한테 할 거면 제 이름은 빼 주세요.
+ [통화가 끝난다 # hangup: contact.team # dur: 1:40 # auto] -> e2_ring

=== e2_team_dec ===
+ [대화창을 닫는다 # leave # linger] -> e2_ring

=== e2_ring ===
+ [받는다] -> e2_call
+ [받지 않는다 # hangup: ring.police # label: hangup.declined] -> e2_dec

=== e2_dec ===
+ [대화창을 닫는다 # leave # linger] -> e2_shop

=== e2_call ===
man: 도윤 씨, 김 조사관입니다. 하린 씨 문자 가셨죠? 그 폰은 지금 어떻게 하셨어요? # voice: ep2_call_0
man: 그리고 그 번호로 여기저기 전화하셨죠? 걱정된다는 분이 계셔서요. # need: called_temp
+ [꺼 놨어요. 문자도 못 봤고요. # say # f: lie1] -> e2_bad
+ [봤어요. 무서워서 어떻게 해야 할지 모르겠어요. # say # f: lie2 # not: mom_full] -> e2_ok
+ [봤어요. 무서워서 어떻게 해야 할지 모르겠어요. # say # f: lie2 # need: mom_full] -> e2_bad
+ [봤고, 하린이한테 답장도 했어요. 곧 버릴게요. # say # f: lie3 # need: sent] -> e2_ok
+ [봤고, 하린이한테 답장도 했어요. 곧 버릴게요. # say # f: lie3 # not: sent] -> e2_bad

=== e2_ok ===
man: 아, 그러셨구나. 그래요, 잘 생각하셨어요. 정리되면 제가 다시 연락드릴게요. # voice: ep2_ok_0
+ [통화가 끝난다 # hangup: ring.police # dur: 0:21 # auto] -> e2_shop

=== e2_bad ===
man: …그래요? 이상하네, 제가 본 거랑은 좀 다른데. 뭐, 알겠습니다. 다시 연락드릴게요. # voice: ep2_bad_0
+ [통화가 끝난다 # hangup: ring.police # dur: 0:24 # auto] -> e2_price

=== e2_price ===
+ [대화창을 닫는다 # leave # linger] -> e2_shop

=== e2_shop ===
+ [받는다] -> e2_shop_call
+ [받지 않는다 # hangup: ring.shop # label: hangup.declined] -> e2_shop_dec

=== e2_shop_call ===
shop: 안녕하세요, 수리점인데요. 맡기신 폰, 드디어 수리가 끝났어요.
shop: 지금 쓰시는 임시폰 가져오시면 바로 바꿔 드릴게. 팀장님 소개로 오신 분이라 수리비도 안 받고요.
+ [내일 갈게요. # say] -> e2_shop_tom
+ [그 폰, 이제 저한테 없어요. # say] -> e2_shop_gone
+ [이 번호로 경찰이라는 사람이 전화했어요. # say # need: warned] -> e2_shop_cop

=== e2_shop_tom ===
shop: 내일이요? 오늘은 안 되고?
shop: 그래요 그럼. 연락드려야 하니까 폰은 켜 놓고 계세요.
+ [통화가 끝난다 # hangup: ring.shop # dur: 0:38 # auto] -> e2_gap

=== e2_shop_gone ===
shop: 없어요? …이상하네.
shop: 아니에요. 찾으시면 켜 놓고 연락 주세요.
+ [통화가 끝난다 # hangup: ring.shop # dur: 0:31 # auto] -> e2_gap

=== e2_shop_cop ===
shop: 경찰이요? 아이고, 또 그러네.
shop: 그만둔 직원이 고객 명단을 들고 나갔어요. 저희 번호가 뜨게 해 놓고 이상한 전화를 돌려요.
shop: 누가 폰 달라고 해도 주지 마시고, 저한테 먼저 가져오세요.
+ [통화가 끝난다 # hangup: ring.shop # dur: 0:52 # auto] -> e2_gap

=== e2_shop_dec ===
+ [대화창을 닫는다 # leave # linger] -> e2_gap

=== e2_gap ===
// 폰을 둘러보는 장면
-> DONE

=== e2_end ===
// 화 끝 화면
-> DONE
