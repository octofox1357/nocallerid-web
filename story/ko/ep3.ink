// 3화 대본. 쓰는 법: docs/INK.md
// 장면의 시각·벨·알림 같은 폰 연출은 data/ep3.json 의 같은 이름에 있다.

=== e3_ring ===
+ [받는다] -> e3_real
+ [받지 않는다 # hangup: ring.cop # label: hangup.declined] -> e3_text

=== e3_text ===
+ [대화창을 닫는다 # leave # linger] -> e3_kept1

=== e3_real ===
cop: 도윤 씨 맞으시죠? 아까 112에 신고하신 건으로 연락드립니다. 지구대 오 경사예요. 현장에 가 봤는데, 문은 잠겨 있고 안에는 아무도 없었어요. 지금 안전한 곳에 계세요? # voice: ep3_real_0
+ [안전해요. 그런데 그 일이 하린이 일이랑 이어져 있어요. # say # f: cop_h] -> e3_real_h
+ [경찰서에 전화해서 확인해 볼게요. # say # f: cop_v # once: cop_v] -> e3_real_v
+ [112로 하린이를 찾아 달라고 하면 안 되나요? # say # f: cop_w # once: cop_w] -> e3_real_w

=== e3_real_h ===
cop: 하린 씨요? 성인 실종은 가족분이 직접 신고하셔야 출입국 같은 조회가 돼요. 도윤 씨는 가족이 아니라서 제가 해 드릴 수 있는 게 많지 않아요. 어머님과는 연락되세요? # voice: ep3_real_h
+ [네, 연락돼요. # say] -> e3_real_e
+ [경찰서에 전화해서 확인해 볼게요. # say # f: cop_v # once: cop_v] -> e3_real_v
+ [112로 하린이를 찾아 달라고 하면 안 되나요? # say # f: cop_w # once: cop_w] -> e3_real_w

=== e3_real_v ===
cop: 네, 그러세요. 지구대 대표번호는 문자로 보내 드릴게요. 확인하시고 다시 말씀하셔도 돼요. # voice: ep3_real_v
+ [안전해요. 그런데 그 일이 하린이 일이랑 이어져 있어요. # say # f: cop_h # not: cop_h] -> e3_real_h
+ [네, 연락돼요. # say # need: cop_h] -> e3_real_e
+ [112로 하린이를 찾아 달라고 하면 안 되나요? # say # f: cop_w # once: cop_w] -> e3_real_w

=== e3_real_w ===
cop: 112는 주소가 있어야 출동할 수 있어요. 그리고 신고한 번호로 바로 회신이 가요. 누가 그 폰을 쥐고 있으면 그 사람이 받게 되고요. 그래서 본인이 못 거는 상황이면 가족분이 신고하시는 게 빨라요. # voice: ep3_real_w
+ [안전해요. 그런데 그 일이 하린이 일이랑 이어져 있어요. # say # f: cop_h # not: cop_h] -> e3_real_h
+ [네, 연락돼요. # say # need: cop_h] -> e3_real_e
+ [경찰서에 전화해서 확인해 볼게요. # say # f: cop_v # once: cop_v] -> e3_real_v

=== e3_real_e ===
cop: 그럼 어머님 신고가 먼저예요. 가진 것 중에 근거가 될 만한 걸 하나만 지금 문자로 보내 주세요. 나머지는 내일 와서 서면으로 하시고요. 그리고 그 폰, 켜 두실 필요 없어요. 배터리 아끼세요. # voice: ep3_real_e
+ [알겠어요. # say # hangup: ring.cop # dur: 1:12 # auto] -> e3_kept1

=== e3_kept1 ===
+ [아무것도 보내지 않는다 # reply: p112 # silent] -> e3_mom

=== e3_k1y ===
+ [대화창을 닫는다 # leave # linger # f: sent_cop] -> e3_mom

=== e3_mom ===
+ [아무것도 보내지 않는다 # reply: mom # silent # need: sent_cop] -> e3_leak
+ [아무것도 보내지 않는다 # reply: mom # silent # not: sent_cop] -> e3_wipe

=== e3_m_cake ===
+ [대화창을 닫는다 # leave # linger # f: mom_report] -> e3_exit

=== e3_m_memo ===
+ [대화창을 닫는다 # leave # linger # f: mom_report] -> e3_exit

=== e3_m_repair ===
+ [대화창을 닫는다 # leave # linger # f: mom_report] -> e3_exit

=== e3_m_vm ===
+ [대화창을 닫는다 # leave # linger # f: mom_report] -> e3_exit

=== e3_exit ===
// 폰을 둘러보는 장면
-> DONE

=== e3_leak ===
// 폰을 둘러보는 장면
-> DONE

=== e3_wipe ===
+ [HomeEye를 연다 # open: homeeye] -> e3_cam

=== e3_cam ===
+ [영상을 모두 본다 # watch] -> e3_end

=== e3_end ===
// 화 끝 화면
-> DONE
