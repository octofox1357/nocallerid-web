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
+ [대화창을 닫는다 # leave # linger] -> e2_ring

=== e2_m2 ===
+ [대화창을 닫는다 # leave # linger] -> e2_ring

=== e2_m3 ===
+ [대화창을 닫는다 # leave # linger] -> e2_ring

=== e2_ring ===
+ [받는다] -> e2_call
+ [받지 않는다 # hangup: ring.police # label: hangup.declined] -> e2_dec

=== e2_dec ===
+ [대화창을 닫는다 # leave # linger] -> e2_gap

=== e2_call ===
man: 도윤 씨, 김 조사관입니다. 하린 씨 문자 가셨죠? 그 폰은 지금 어떻게 하셨어요? # voice: ep2_call_0
+ [꺼 놨어요. 문자도 못 봤고요. # say # f: lie1] -> e2_bad
+ [봤어요. 무서워서 어떻게 해야 할지 모르겠어요. # say # f: lie2 # not: mom_full] -> e2_ok
+ [봤어요. 무서워서 어떻게 해야 할지 모르겠어요. # say # f: lie2 # need: mom_full] -> e2_bad
+ [봤고, 하린이한테 답장도 했어요. 곧 버릴게요. # say # f: lie3 # need: sent] -> e2_ok
+ [봤고, 하린이한테 답장도 했어요. 곧 버릴게요. # say # f: lie3 # not: sent] -> e2_bad

=== e2_ok ===
man: 아, 그러셨구나. 그래요, 잘 생각하셨어요. 정리되면 제가 다시 연락드릴게요. # voice: ep2_ok_0
+ [통화가 끝난다 # hangup: ring.police # dur: 0:21 # auto] -> e2_gap

=== e2_bad ===
man: …그래요? 이상하네, 제가 본 거랑은 좀 다른데. 뭐, 알겠습니다. 다시 연락드릴게요. # voice: ep2_bad_0
+ [통화가 끝난다 # hangup: ring.police # dur: 0:24 # auto] -> e2_price

=== e2_price ===
+ [대화창을 닫는다 # leave # linger] -> e2_gap

=== e2_gap ===
// 폰을 둘러보는 장면
-> DONE

=== e2_end ===
// 화 끝 화면
-> DONE
