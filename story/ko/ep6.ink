// 6화 대본. 쓰는 법: docs/INK.md
// 장면의 시각·벨·알림 같은 폰 연출은 data/ep6.json 의 같은 이름에 있다.

=== e6_ring ===
+ [받는다] -> e6_mim
+ [받지 않는다 # hangup: ring.stranger # label: hangup.declined] -> e6_mtext

=== e6_mtext ===
+ [대화창을 닫는다 # leave # linger] -> e6_open

=== e6_mim ===
woman: 도윤아. 나야. 길게 못 해. 지금 경찰이 와 있는데 오해야. 나 괜찮으니까 돌려보내 줘. # voice: ep6_mim_0
+ [곰이라고 한 번만 불러 봐. # say # f: unmask, hold] -> e6_ma
+ [알겠어. 지금 말할게. # say # f: hold] -> e6_mb
+ [방금 경찰한테 문 열어 달라고 했어. # say # f: late] -> e6_mc
+ […… # say] -> e6_md

=== e6_ma ===
woman: …도윤아. 시간 없어. 돌려보내 줘. # voice: ep6_mim_a
+ […… # say # hangup: ring.stranger # dur: 0:21 # auto] -> e6_open

=== e6_mb ===
woman: 응. 고마워. 기다릴게. # voice: ep6_mim_b
+ […… # say # hangup: ring.stranger # dur: 0:26 # auto] -> e6_open

=== e6_mc ===
man: …그렇게까지 하는구나. # voice: ep6_jae_c
+ […… # say # hangup: ring.stranger # dur: 0:17 # auto] -> e6_open

=== e6_md ===
woman: 도윤아? …도윤아. # voice: ep6_mim_d
+ […… # say # hangup: ring.stranger # dur: 0:15 # auto] -> e6_open

=== e6_open ===
+ [받는다] -> e6_site

=== e6_site ===
cop: 도윤 씨, 문을 열었습니다. # voice: ep6_cop_0
+ [네. # say # not: late # f: caught] -> e6_cap
+ [네. # say # need: late, hold # f: caught] -> e6_cap2
+ [네. # say # need: late # not: hold] -> e6_esc

=== e6_cap ===
cop: 안에 여성 한 명, 남성 한 명 있습니다. 남성은 현장에서 확인 중입니다. 여성분은 의식이 있습니다. # voice: ep6_cop_on
cop: 여성분이 도윤 씨를 찾으십니다. 바꿔 드리겠습니다. # voice: ep6_cop_end
+ [네. # say] -> e6_har

=== e6_cap2 ===
cop: 안에 여성분 한 명입니다. 남성은 건물을 나갔지만 방금 통화 위치로 근처에서 확인했습니다. # voice: ep6_cop_trace
cop: 여성분이 도윤 씨를 찾으십니다. 바꿔 드리겠습니다. # voice: ep6_cop_end
+ [네. # say] -> e6_har

=== e6_esc ===
cop: 안에 여성분 한 명입니다. 뒤쪽 창문이 열려 있고 남성은 없습니다. 지금 수색 중입니다. # voice: ep6_cop_late
cop: 여성분이 도윤 씨를 찾으십니다. 바꿔 드리겠습니다. # voice: ep6_cop_end
+ [네. # say] -> e6_har

=== e6_har ===
harin: …곰? # voice: ep6_har_0
+ [괜찮아? 다친 데는 없어? # say] -> e6_hr1
+ [문 앞에서 번호 두 번 틀리던 소리, 들었어. # say # f: wrongcode] -> e6_hr2
+ [철교에서 우산 쓴 적 없잖아. # say] -> e6_hr3

=== e6_hr1 ===
harin: 응. 안 다쳤어. 곰 목소리 들으니까 이제 괜찮아 # voice: ep6_har_r1
harin: 우산 사진 보냈지. 그거 보고 알았어 # voice: ep6_har_eu # need: sent_umbrella
harin: 철교 사진 보내서 놀랐어. 알아들었구나 싶었어 # voice: ep6_har_eb # need: sent_bridge
+ […… # say # hangup: ring.cop # dur: 2:10 # auto] -> e6_after

=== e6_hr2 ===
harin: 응 그거 내가 일부러 그랬어. 시간 벌려고. 두 번 틀리게 불러 줬어 # voice: ep6_har_r2
harin: 우산 사진 보냈지. 그거 보고 알았어 # voice: ep6_har_eu # need: sent_umbrella
harin: 철교 사진 보내서 놀랐어. 알아들었구나 싶었어 # voice: ep6_har_eb # need: sent_bridge
+ […… # say # hangup: ring.cop # dur: 2:10 # auto] -> e6_after

=== e6_hr3 ===
harin: 맞아 철교 아니었잖아. 곰이면 알 거라고 했어 # voice: ep6_har_r3
harin: 우산 사진 보냈지. 그거 보고 알았어 # voice: ep6_har_eu # need: sent_umbrella
harin: 철교 사진 보내서 놀랐어. 알아들었구나 싶었어 # voice: ep6_har_eb # need: sent_bridge
+ […… # say # hangup: ring.cop # dur: 2:10 # auto] -> e6_after

=== e6_after ===
// 폰을 둘러보는 장면
-> DONE

=== e6_last ===
// 폰을 둘러보는 장면
-> DONE

=== e6_end ===
// 화 끝 화면
-> DONE
