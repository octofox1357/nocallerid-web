// 1화 대본. 쓰는 법: docs/INK.md
// 장면의 시각·벨·알림 같은 폰 연출은 data/ep1.json 의 같은 이름에 있다.

=== pre0 ===
10/4(일) 밤. 집에 가는 지하철. # caption
+ [받는다] -> pre

=== pre ===
harin: 여보세요? 도윤아, 나야. 지금 통화 괜찮아? # voice: ep1_rec_a
+ [응, 괜찮아. 무슨 일이야? # say] -> prb

=== prb ===
harin: 아… 응. 사실 며칠 전부터 말하려고 했는데, 말이 잘 안 나오더라. # voice: ep1_rec_b
+ […무슨 소리야? # say] -> prc

=== prc ===
harin: 도윤아, 나 할 말 있어. 나 해외 취업 됐어. 후쿠오카에 있는 호텔인데, 숙소도 준대. 내일 아침 비행기야. 그러니까 우리, 여기까지 하자. # voice: ep1_rec_3c
+ [잠깐만. 하린아— # hangup: ring.harin # dur: 0:31 # say] -> chat0

=== chat0 ===
+ [문자를 연다 # open: sms] -> chat1

=== chat1 ===
+ [대화창을 닫는다 # leave # linger] -> s

=== s ===
연락이 끊긴 지 41일째. 연남동 빌라 201호, 하린의 집. # caption
집주인이 방을 빼 달라고 해서 주방부터 짐을 싸고 있었다.
전자레인지 문이 열린다. # sound # sfx: microwave
안에 휴대폰이 있다.
휴대폰을 켜 보았다.
+ [충전기에 꽂는다 # tap] -> inv

=== inv ===
// 폰을 둘러보는 장면
-> DONE

=== momask ===
+ [어머니, 저 도윤이에요. 하린이 폰이 집에 있었어요. # reply: mom] -> ask1

=== ask1 ===
// 폰을 둘러보는 장면
-> DONE

=== told1 ===
+ [대화창을 닫는다 # leave # linger] -> lull1

=== lull1 ===
// 폰을 둘러보는 장면
-> DONE

=== bell ===
+ [받는다] -> fv

=== fv ===
woman: 도윤아, 나야. 길게 못 해. 엄마한테 괜한 말 하지 마. 나 잘 지내. 부탁이야. # voice: ep1_fv_0e
+ [하린아, 어디냐고 묻는다] -> fvy
+ [평소에 나를 뭐라고 불렀는지 묻는다] -> fvt

=== fvy ===
me: 하린아? 하린아, 너 지금 어디야.
+ [통화가 끝난다 # hangup: ring.blocked # dur: 0:09 # auto] -> lull2

=== fvt ===
me: 너 평소에 나 뭐라고 불렀어?
woman: …도윤아. 시간 없어. 부탁이야. # voice: ep1_fvt_1b
+ [통화가 끝난다 # hangup: ring.blocked # dur: 0:14 # auto] -> lull2

=== lull2 ===
// 폰을 둘러보는 장면
-> DONE

=== call1 ===
+ [받는다 # f: cop_called] -> p1

=== p1 ===
man: 아, 여보세요. 서하린 씨 핸드폰 맞죠? 저 마포서 김 조사관인데요, 어머님이 접수하신 가출 신고 건 때문에 연락드렸어요. # voice: ep1_p1_0c
me: …하린이 남자친구, 한도윤입니다.
man: 아, 도윤 씨구나. 확인해 보니까 하린 씨, 10월 5일에 후쿠오카로 출국하셨어요. 본인이 나가신 겁니다. 하린 씨 핸드폰은 어떻게 찾으셨나요? # voice: ep1_p1_2c
+ [전자레인지에서 찾았다고 말한다] -> p2
+ [소속을 다시 묻는다 # f: probed] -> p2b
+ [하린이 지금 어디 있는지 묻는다] -> p1h

=== p1h ===
me: 하린이 지금 어디 있는지는 알 수 없나요?
man: 후쿠오카까지만 확인돼요. 본인이 아무한테도 알리지 말아 달라고 하셨거든요. 아무튼 하린 씨 핸드폰은 어떻게 찾으셨나요? # voice: ep1_p1h_1b
+ [전자레인지에서 찾았다고 말한다] -> p2
+ [소속을 다시 묻는다 # f: probed] -> p2b

=== p2b ===
me: 조사관님, 소속이랑 성함 다시 한 번만 말씀해 주세요.
man: 아, 소속이요? 마포서죠, 마포서. 제가 지금 외근 중이라… 가서 신분증이랑 다 보여 드릴게요. # voice: ep1_p2b_1b
+ [전자레인지에서 찾았다고 말한다] -> p2

=== p2 ===
me: 전자레인지 안에 있었어요. 이상해서 한번 켜 봤어요.
man: 전자레인지요? 아이고, 별데다 두셨네. 아무튼 이게, 신고를 종결하려면 그 폰을 한 번은 봐야 되거든요. 마침 연남동이라 잠깐 들를게요. 비밀번호 걸려 있어요? # voice: ep1_p2_2d
+ [없다고 말한다] -> p2z
+ [경찰서로 가져다 드린다고 말한다 # f: probed] -> p2s

=== p2s ===
me: 제가 경찰서로 가져다 드릴게요.
man: 아이고, 거기까지 오실 것 없어요. 제가 마침 근처라 금방 들르거든요. 그래서 비밀번호는 걸려 있어요? # voice: ep1_p2s_1
+ [없다고 말한다] -> p2z

=== p2z ===
me: 없어요.
man: 아, 없어요? 서로 편하겠네. 화면만 쓱 보면 돼요. 20분이면 가니까, 충전기 꽂아 두고 계세요. # voice: ep1_p2_4e
+ [통화가 끝난다 # hangup: ring.police # dur: 0:58 # auto] -> after

=== after ===
+ [네. 지금 들른대요. # reply: mom] -> told2

=== told2 ===
+ [대화창을 닫는다 # leave # linger] -> door

=== told2w ===
+ [대화창을 닫는다 # leave # linger] -> door

=== door ===
20분 뒤. # caption
딩동. # sound # sfx: doorbell
렌즈 너머, 검은 점퍼의 남자가 경찰 신분증을 들어 보인다.
+ [렌즈에서 눈을 뗀다] -> prep
+ [문에 귀를 댄다] -> doorear

=== doorear ===
문 너머에서 남자가 다른 전화를 받는다. # sound
man: 네에, 아, 액정이요? 그건 내일 오전에 찾으러 오시면 돼요. # voice: ep1_doorear_0
+ [렌즈에서 눈을 뗀다 # tap] -> prep

=== prep ===
// 폰을 둘러보는 장면
-> DONE

=== doorloud ===
문 앞의 기척이 뚝 멎는다. # sound
+ [받는다] -> f5
+ [거절한다 # hangup: ring.police # label: hangup.declined] -> f6

=== f5 ===
man: 아, 안에 계셨네요. 벨소리가 들려서요. 마포서 김 조사관입니다. 잠깐이면 돼요. # voice: ep1_loud_c
+ [문을 연다 # tap] -> f5_1

=== f5_1 ===
문을 열자 남자가 신분증을 보이며 꾸벅 인사한다.
man: 걱정 많으셨죠. 폰은 확인만 하고 돌려드릴게요. 하린 씨랑 연락 닿으면 제일 먼저 알려드리고요. # voice: ep1_take_1
+ [폰을 건넨다 # tap] -> f5_f

=== f5_f ===
// 실패 화면
-> DONE

=== f6 ===
man: 도윤 씨? 전화가 끊겨서요. 마포서에서 나왔습니다. 잠깐이면 돼요. # voice: ep1_loud_d
+ [문을 연다 # tap] -> f6_1

=== f6_1 ===
문을 열자 남자가 신분증을 보이며 꾸벅 인사한다.
man: 걱정 많으셨죠. 폰은 확인만 하고 돌려드릴게요. 하린 씨랑 연락 닿으면 제일 먼저 알려드리고요. # voice: ep1_take_1
+ [폰을 건넨다 # tap] -> f6_f

=== f6_f ===
// 실패 화면
-> DONE

=== doorring ===
+ [받는다] -> doorcall
+ [거절한다 # hangup: ring.police # label: hangup.declined] -> doorskip

=== doorskip ===
딩동. 딩동. # sound # sfx: doorbell
+ [벨이 멎을 때까지 기다린다 # tap] -> stairs

=== doorcall ===
man: 도윤 씨, 아까 그 김 조사관이에요. 벨 눌렀는데 기척이 없어서. 지금 안에 계세요? # voice: ep1_doorcall_1b
+ [지금 밖이에요. 내일 서로 갈게요. # say] -> doorlie
+ [신분증 사진부터 보내 주세요. # say] -> doorid
+ [경찰서에 전화해서 확인해 보겠다고 한다] -> doorverify
+ [문을 연다 # hangup: ring.police # dur: 0:09] -> f2

=== doorid ===
man: 아, 사진이요? 업무 폰이라 문자는 좀 그런데, 렌즈에 대 드릴게요. 보이시죠? # voice: ep1_doorid_1
+ [지금 밖이에요. 내일 서로 갈게요. # say] -> doorlie
+ [경찰서에 전화해서 확인해 보겠다고 한다] -> doorverify
+ [문을 연다 # hangup: ring.police # dur: 0:09] -> f2

=== doorlie ===
man: 아, 밖이세요? 아이고, 전화부터 드릴걸. 그럼 내일 뵙죠. 그 폰은 끄지 말고 갖고 계시고요. # voice: ep1_doorlie_0b
+ [통화가 끝난다 # hangup: ring.police # dur: 0:19 # auto] -> stairs

=== doorverify ===
me: 경찰서에 전화해서 확인해 볼게요.
man: 아, 그럼요. 요즘 사칭이 워낙 많아서 확인하시는 게 맞아요. 저는 들어가 보고, 내일 다시 올게요. # voice: ep1_doorverify_2
+ [통화가 끝난다 # hangup: ring.police # dur: 0:19 # auto] -> stairs

=== f2 ===
문을 열자 남자가 신분증을 보이며 꾸벅 인사한다.
+ [인사를 받는다 # tap] -> f2_1

=== f2_1 ===
man: 걱정 많으셨죠. 폰은 확인만 하고 돌려드릴게요. 하린 씨랑 연락 닿으면 제일 먼저 알려드리고요. # voice: ep1_take_1
+ [폰을 건넨다 # tap] -> f2_f

=== f2_f ===
// 실패 화면
-> DONE

=== stairs ===
발소리가 계단을 내려간다. # sound # sfx: footsteps
+ [발소리가 멀어질 때까지 기다린다 # tap] -> wait

=== wait ===
현관 앞이 조용해졌다.
+ [창밖을 내다본다 # f: looked # once: looked] -> window
+ [어머니에게 문자한다 # f: asked112 # once: asked112] -> waitmom
+ [지금 집을 빠져나간다] -> f7
+ [문을 잠그고 기다린다] -> hide

=== window ===
골목 가로등 아래에 검은 점퍼가 서 있다.
담배를 문 채 이 창을 올려다본다.
+ [창에서 물러난다 # tap] -> wait

=== waitmom ===
+ [어머니, 그 사람이 집 앞에 왔어요. 112에 신고해 주세요. # reply: mom] -> waitsent

=== waitsent ===
+ [대화창을 닫는다 # leave # linger] -> wait

=== f7 ===
계단을 반쯤 내려갔을 때 센서등이 켜졌다.
아까 그 남자가 올라오다 반갑게 손을 든다.
+ [걸음을 멈춘다 # tap] -> f7_1

=== f7_1 ===
man: 어, 도윤 씨? 마침 잘 만났네요. 다시 올라가던 길이었어요. # voice: ep1_stairs_0
man: 걱정 많으셨죠. 폰은 확인만 하고 돌려드릴게요. 하린 씨랑 연락 닿으면 제일 먼저 알려드리고요. # voice: ep1_take_1
+ [폰을 건넨다 # tap] -> f7_f

=== f7_f ===
// 실패 화면
-> DONE

=== hide ===
삑삑삑삑. 비밀번호가 틀렸습니다. # sound # sfx: doorFail
삑삑삑삑. 비밀번호가 틀렸습니다. # sound # sfx: doorFail
+ [싱크대 아래 수납장에 숨는다] -> in1
+ [베란다로 나간다] -> f8

=== f8 ===
삑삑삑삑. 열렸습니다. # sound # sfx: doorOpen
발소리가 곧장 베란다 쪽으로 온다. # sound # sfx: footsteps
베란다 문이 드르륵 열린다. # sound
+ [난간으로 물러난다 # tap] -> f8_1

=== f8_1 ===
man: 어, 도윤 씨? 여기 계셨어요? 문이 열려 있길래 무슨 일 난 줄 알았어요. # voice: ep1_found_0
man: 걱정 많으셨죠. 폰은 확인만 하고 돌려드릴게요. 하린 씨랑 연락 닿으면 제일 먼저 알려드리고요. # voice: ep1_take_1
+ [폰을 건넨다 # tap] -> f8_f

=== f8_f ===
// 실패 화면
-> DONE

=== in1 ===
삑삑삑삑. 열렸습니다. # sound # sfx: doorOpen
man: …계세요? # voice: ep1_safe_6
발소리가 거실로 천천히 들어온다. # sound # sfx: footsteps
+ [숨을 죽인다 # tap] -> in2

=== in2 ===
서랍이 열리고 닫힌다. # sound # sfx: drawer
서랍이 하나 더 열린다. # sound # sfx: drawer
문틈으로 검은 운동화가 지나간다.
+ [몸을 더 웅크린다 # tap] -> in3

=== in3 ===
바로 위에서 전자레인지 문이 열린다. # sound # sfx: microwave
man: …없네. # voice: ep1_in_none
삑, 삑, 삑. 그가 번호를 누른다. # sound # sfx: keypad
+ [폰을 움켜쥔다 # tap] -> ring

=== ring ===
발소리가 수납장 앞에서 멈췄다. # sound
+ [받는다] -> f3
+ [거절한다 # hangup: ring.stranger # label: hangup.declined] -> f4
+ [측면 버튼으로 무음] -> hold

=== f3 ===
아무 소리도 없다. 숨소리뿐이다.
방 안의 시계 소리가 수화기 너머에서 겹쳐 들린다.
+ [누구냐고 묻는다 # hangup: ring.stranger # dur: 0:05 # tap] -> f3_1

=== f3_1 ===
수납장 문이 열린다. # sound
man: 어, 도윤 씨? 여기 계셨어요? 문이 열려 있길래 무슨 일 난 줄 알았어요. # voice: ep1_found_0
man: 걱정 많으셨죠. 폰은 확인만 하고 돌려드릴게요. 하린 씨랑 연락 닿으면 제일 먼저 알려드리고요. # voice: ep1_take_1
+ [폰을 건넨다 # tap] -> f3_f

=== f3_f ===
// 실패 화면
-> DONE

=== f4 ===
+ [다시 거절한다] -> f4_1
+ [받는다] -> f3

=== f4_1 ===
수납장 문이 열린다. # sound
man: 어, 도윤 씨? 여기 계셨어요? 문이 열려 있길래 무슨 일 난 줄 알았어요. # voice: ep1_found_0
man: 걱정 많으셨죠. 폰은 확인만 하고 돌려드릴게요. 하린 씨랑 연락 닿으면 제일 먼저 알려드리고요. # voice: ep1_take_1
+ [폰을 건넨다 # tap] -> f4_f

=== f4_f ===
// 실패 화면
-> DONE

=== hold ===
문틈 바로 앞에 운동화 두 짝이 서 있다.
수납장 손잡이가 천천히 당겨진다. # sound
+ [안에서 문을 붙잡는다] -> f9
+ [숨을 참고 가만히 있는다] -> peek

=== f9 ===
문이 멈춘다. 그가 더 세게 당긴다.
man: 어? 도윤 씨예요? 놀라지 마세요, 경찰이에요. # voice: ep1_found_1
+ [손에 힘이 풀린다 # tap] -> f9_1

=== f9_1 ===
수납장 문이 열린다. # sound
man: 걱정 많으셨죠. 폰은 확인만 하고 돌려드릴게요. 하린 씨랑 연락 닿으면 제일 먼저 알려드리고요. # voice: ep1_take_1
+ [폰을 건넨다 # tap] -> f9_f

=== f9_f ===
// 실패 화면
-> DONE

=== peek ===
문이 한 뼘 열린다. 빛이 발등에 닿는다.
멀리서 사이렌이 가까워진다. # sound # sfx: siren # need: asked112
그의 주머니에서 전화가 떨린다. # sound # sfx: vibrate # not: asked112
+ [움직이지 않는다 # tap] -> mute

=== mute ===
man: …아이씨. # voice: ep1_in_siren # need: asked112
man: …네. 지금 나갈게요. # voice: ep1_in_leave # not: asked112
발소리가 급하게 멀어진다. # sound # sfx: footsteps
문이 열리고 닫힌다. 잠겼습니다. # sound # sfx: doorClose
+ [전원을 끄고 집을 나선다 # tap] -> home

=== home ===
그날 저녁. 합정역 대합실. # caption
112에 신고하고, 임시 폰은 끈 채 여기까지 왔다.
벤치에 앉아 그 폰을 꺼냈다.
+ [전원을 켠다 # tap] -> boot

=== boot ===
+ [설정을 연다 # open: settings] -> set1
+ [다른 앱부터 연다 # open: * # except: sms, calls, contacts, vmail] -> fset
+ [어머니, 저는 무사해요. 이따 제 폰으로 전화드릴게요. # reply: mom # f: told_mom # once: told_mom] -> boot

=== fset ===
로딩 표시가 돈다. 상단에 신호 막대가 올라간다.
+ [조금 더 기다린다 # tap] -> fset_1

=== fset_1 ===
막대가 가득 찼다. 어딘가로 무언가가 나가고 있다.
+ [설정을 서둘러 연다 # tap] -> fset_f

=== fset_f ===
// 실패 화면
-> DONE

=== set1 ===
+ [위치 서비스를 끈다 # toggle: loc] -> set2
+ [비행기 모드를 켠다 # toggle: air] -> set_air

=== set2 ===
+ [비행기 모드를 켠다 # toggle: air] -> he

=== set_air ===
+ [위치 서비스를 끈다 # toggle: loc] -> he

=== he ===
+ [1121 # code: 1121] -> cam_off

=== cam_off ===
+ [설정을 연다 # open: settings] -> net

=== net ===
+ [와이파이를 켠다 # toggle: wifi] -> online

=== online ===
+ [HomeEye를 연다 # open: homeeye] -> cam

=== cam ===
+ [영상을 모두 본다 # watch] -> ping

=== ping ===
+ [문자를 연다 # open: sms] -> ping_read

=== ping_read ===
+ [대화창을 닫는다 # leave # linger] -> e2start

=== e2start ===
// 화 끝 화면
-> DONE
