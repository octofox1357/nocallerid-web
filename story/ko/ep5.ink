// 5화 대본. 쓰는 법: docs/INK.md
// 장면의 시각·벨·알림 같은 폰 연출은 data/ep5.json 의 같은 이름에 있다.

=== e5_report ===
// 폰을 둘러보는 장면
-> DONE

=== e5_pick ===
+ [12번 # code: 12 # thread: d_cop # f: w12, late] -> e5_n12
+ [17번 # code: 17 # thread: d_cop # not: w12, w31, w40 # f: first] -> e5_ring
+ [17번 # code: 17 # thread: d_cop] -> e5_ring
+ [31번 # code: 31 # thread: d_cop # f: w31, late] -> e5_n31
+ [40번 # code: 40 # thread: d_cop # f: w40, late] -> e5_n40

=== e5_n12 ===
+ [12번 # code: 12 # thread: d_cop # f: w12, late] -> e5_n12
+ [17번 # code: 17 # thread: d_cop # not: w12, w31, w40 # f: first] -> e5_ring
+ [17번 # code: 17 # thread: d_cop] -> e5_ring
+ [31번 # code: 31 # thread: d_cop # f: w31, late] -> e5_n31
+ [40번 # code: 40 # thread: d_cop # f: w40, late] -> e5_n40

=== e5_n31 ===
+ [12번 # code: 12 # thread: d_cop # f: w12, late] -> e5_n12
+ [17번 # code: 17 # thread: d_cop # not: w12, w31, w40 # f: first] -> e5_ring
+ [17번 # code: 17 # thread: d_cop] -> e5_ring
+ [31번 # code: 31 # thread: d_cop # f: w31, late] -> e5_n31
+ [40번 # code: 40 # thread: d_cop # f: w40, late] -> e5_n40

=== e5_n40 ===
+ [12번 # code: 12 # thread: d_cop # f: w12, late] -> e5_n12
+ [17번 # code: 17 # thread: d_cop # not: w12, w31, w40 # f: first] -> e5_ring
+ [17번 # code: 17 # thread: d_cop] -> e5_ring
+ [31번 # code: 31 # thread: d_cop # f: w31, late] -> e5_n31
+ [40번 # code: 40 # thread: d_cop # f: w40, late] -> e5_n40

=== e5_ring ===
+ [받는다 # f: jae_ans] -> e5_call
+ [받지 않는다 # hangup: ring.stranger # label: hangup.declined] -> e5_text

=== e5_text ===
+ [대화창을 닫는다 # leave # linger] -> e5_wait

=== e5_call ===
man: 도윤 씨. 늦은 시간에 죄송합니다. 하린 씨 일로 전화드렸어요. 하린 씨 폰이 지금 어디 있는지 알 수 있을까요. 본인 물건이라 제가 돌려줘야 해서요. # voice: ep5_jae_0
man: 의심 많으신 건 알아요. 그래도 제 얘기부터 들어 주세요. # voice: ep5_jae_p # need: probed
+ [그 폰은 꺼졌어요. 배터리가 다 돼서요. # say # f: calm] -> e5_c1
+ [그 폰은 처음부터 꺼 뒀어요. # say # f: late] -> e5_c2
+ [하린이 지금 어디 있어요. # say] -> e5_c3
+ […… # say] -> e5_c4

=== e5_c1 ===
man: 그래요. 배터리가요. …알겠습니다. 하린 씨 폰은 제가 알아서 할게요. 도윤 씨는 더 신경 쓰지 마세요. # voice: ep5_jae_c1
+ […… # say # hangup: ring.stranger # dur: 0:41 # auto] -> e5_wait

=== e5_c2 ===
man: 처음부터요? 와이파이에 붙은 거 다 봤는데. …거짓말하지 마. # voice: ep5_jae_c2
+ […… # say # hangup: ring.stranger # dur: 0:19 # auto] -> e5_wait

=== e5_c3 ===
man: …도윤 씨, 그런 질문은 서로 곤란해지는 질문이에요. 폰이나 잘 챙겨서 돌려주세요. # voice: ep5_jae_c3
+ […… # say # hangup: ring.stranger # dur: 0:33 # auto] -> e5_wait

=== e5_c4 ===
man: …대답이 없으시네요. 알겠습니다. 끊을게요. # voice: ep5_jae_c4
+ […… # say # hangup: ring.stranger # dur: 0:22 # auto] -> e5_wait

=== e5_wait ===
// 폰을 둘러보는 장면
-> DONE

=== e5_arrive ===
+ [받는다] -> e5_site

=== e5_site ===
cop: 도윤 씨, 17번 앞입니다. 지금 도착했습니다. # voice: ep5_cop_0
+ [네. # say # not: late] -> e5_on
+ [네. # say # need: late] -> e5_late

=== e5_on ===
cop: 1층 가게는 불이 꺼져 있고요, 3층에서 소리가 납니다. 문은 안에서 잠겨 있어요. # voice: ep5_cop_on
cop: 소방에 문 개방을 요청했습니다. 도착할 때까지 건물 앞에서 대기하겠습니다. # voice: ep5_cop_end
+ [알겠습니다. # say # hangup: ring.cop # dur: 0:58 # auto] -> e5_end

=== e5_late ===
cop: 이웃분이 조금 전까지 3층에서 소리가 났다고 합니다. 지금은 조용하고요. 문은 안에서 잠겨 있어요. # voice: ep5_cop_late
cop: 소방에 문 개방을 요청했습니다. 도착할 때까지 건물 앞에서 대기하겠습니다. # voice: ep5_cop_end
+ [알겠습니다. # say # hangup: ring.cop # dur: 0:58 # auto] -> e5_end

=== e5_end ===
// 화 끝 화면
-> DONE
