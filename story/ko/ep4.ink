// 4화 대본. 쓰는 법: docs/INK.md
// 장면의 시각·벨·알림 같은 폰 연출은 data/ep4.json 의 같은 이름에 있다.

=== e4_last ===
// 폰을 둘러보는 장면
-> DONE

=== e4_off ===
+ [임시 폰을 끈다 # tap] -> e4_find

=== e4_find ===
// 폰을 둘러보는 장면
-> DONE

=== e4_dial ===
+ [112에 전화한다 # open: calls] -> e4_call

=== e4_call ===
cop: 112입니다. 어떤 일이세요? # voice: ep4_112_0
+ [서하린이라는 사람이 사라졌어요. 어머님이 신고하셨어요. # say # need: mom_report] -> e4_w
+ [서하린이라는 사람이 사라졌어요. 한 달 넘게 연락이 안 돼요. # say # not: mom_report] -> e4_w

=== e4_w ===
cop: 서하린 씨요? 어머님 신고가 접수돼 있네요. 위치를 아시는 게 있나요? # voice: ep4_112_wa # need: mom_report
cop: 서하린 씨요? 가족분 신고가 먼저 필요하지만 일단 말씀해 보세요. 위치를 아시는 게 있나요? # voice: ep4_112_wb # not: mom_report
+ [파주에 있는 철교 근처 강가 같아요. # say # f: g_a # once: g_a] -> e4_p1
+ [녹음 뒤로 열차가 다리를 지나가는 소리가 들렸어요. # say # f: g_b # once: g_b] -> e4_p1
+ [벨은 누르지 말라며 문 앞에 두고 가는 배달이 와요. # say # f: g_c # once: g_c] -> e4_p1
+ [더는 모르겠어요. # say] -> e4_en

=== e4_p1 ===
cop: 그것만으로는 어디로 가야 할지 알 수가 없어요. 더 말씀해 주실 게 있나요? # voice: ep4_112_p1
+ [파주에 있는 철교 근처 강가 같아요. # say # f: g_a # once: g_a] -> e4_p2
+ [녹음 뒤로 열차가 다리를 지나가는 소리가 들렸어요. # say # f: g_b # once: g_b] -> e4_p2
+ [벨은 누르지 말라며 문 앞에 두고 가는 배달이 와요. # say # f: g_c # once: g_c] -> e4_p2
+ [더는 모르겠어요. # say] -> e4_en

=== e4_p2 ===
cop: 파주 쪽이군요. 관할 지구대로 연결해서 순찰을 요청할게요. 더 있으면 말씀해 주세요. # voice: ep4_112_p2a # need: g_a
cop: 두 가지면 범위를 조금 좁힐 수 있겠네요. 순찰을 요청할게요. 더 있으면 말씀해 주세요. # voice: ep4_112_p2b # not: g_a
+ [파주에 있는 철교 근처 강가 같아요. # say # f: g_a # once: g_a] -> e4_p3
+ [녹음 뒤로 열차가 다리를 지나가는 소리가 들렸어요. # say # f: g_b # once: g_b] -> e4_p3
+ [벨은 누르지 말라며 문 앞에 두고 가는 배달이 와요. # say # f: g_c # once: g_c] -> e4_p3
+ [더는 모르겠어요. # say] -> e4_ea

=== e4_p3 ===
cop: 철교 근처 강변 건물들을 순찰로 확인해 볼게요. 말씀하신 건 전부 적어 뒀어요. # voice: ep4_112_p3
+ [더는 모르겠어요. # say] -> e4_ea

=== e4_en ===
cop: 죄송하지만 지금은 출동하기 어려워요. 더 알게 되면 이 번호로 다시 전화 주세요. # voice: ep4_112_en
+ [알겠습니다. # say # hangup: ring.112 # dur: 1:04 # auto] -> e4_wait

=== e4_ea ===
cop: 알겠습니다. 관할에 요청해 뒀으니 이 번호로 연락드릴게요. # voice: ep4_112_ea
+ [알겠습니다. # say # hangup: ring.112 # dur: 1:04 # auto] -> e4_wait

=== e4_wait ===
// 폰을 둘러보는 장면
-> DONE

=== e4_signal ===
// 폰을 둘러보는 장면
-> DONE

=== e4_end ===
// 화 끝 화면
-> DONE
