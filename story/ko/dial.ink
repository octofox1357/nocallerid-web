// 도윤이 먼저 거는 전화. 쓰는 법: docs/INK.md
// 누구에게 언제 어떤 장면이 붙는지는 data/dial.json 의 book 에 있다. 아직 목소리는 없다(글만).
// 한 통에 새로 여는 궁금증은 하나만 둔다.
// -> dl_end 로 가는 선택지에는 # hangup: 이 필요하다. # f: heard_… 를 달면 다시 걸었을 때 받지 않는다.

// ───── 어머니: 하린의 폰으로 ─────
=== dl_mom_t ===
mom: 하린이니?! 하린아!
+ [어머니, 저 도윤이에요. # say] -> dl_mom_t2

=== dl_mom_t2 ===
mom: …도윤이구나. 번호가 하린이라 순간..
mom: 그 애 이름이 뜨니까 손이 떨려서 한참 못 눌렀어.
+ [하린이 마지막 연락이 언제였어요? # say] -> dl_mom_t3
+ [죄송해요. 문자로 드릴게요. # say # hangup: contact.mom # f: heard_mom_t] -> dl_end

=== dl_mom_t3 ===
mom: 10월 4일 밤. 외국에 일하러 간다고, 전화하지 말라고. 문자만 왔어.
mom: 목소리는 못 들었어. 한 번도.
+ [네.. 또 연락드릴게요. # say # hangup: contact.mom # f: heard_mom_t] -> dl_end

// ───── 어머니: 내 폰으로 ─────
=== dl_mom_d ===
mom: 도윤아. 안 그래도 걸까 했다. 밥은 먹었니?
+ [먹었어요. 하린이 연락은 없었죠? # say] -> dl_mom_d2

=== dl_mom_d2 ===
mom: 없어.. 그 애 폰에서 뭐 나오면 나한테 보여 줘. 말로만 들으면 내가 못 믿어.
+ [네, 그럴게요. # say # hangup: contact.hmom # f: heard_mom_d] -> dl_end

=== dl_mom_cake ===
mom: 그 케이크 말이야. 12월에 찾으러 가겠다고 주문해 놓고, 다음 날 안 돌아온다고 했다는 거잖니.
mom: 마음이 바뀐 걸 수도 있지만.. 자꾸 걸려.
+ [저도 그래요. # say # hangup: contact.hmom # f: heard_mom_cake] -> dl_end

=== dl_mom_e2 ===
mom: 도윤아, 너 지금 어디니? 목소리가 왜 그래.
+ [괜찮아요. 별일 없어요. # say] -> dl_mom_e2b

=== dl_mom_e2b ===
mom: 괜찮다는 말은 하린이도 맨날 했어.
mom: 혼자 어디 가지 마라. 알았지?
+ [알겠어요. # say # hangup: contact.hmom # f: heard_mom_e2] -> dl_end

// ───── 팀장: 하린의 폰으로 ─────
=== dl_team_t ===
신호가 한 번 가기도 전에 받는다. # sound
team: 하린 씨?! 하린 씨 맞아요?
team: 지금 어디예요. …그 얘기, 아무한테도 안 했죠?
+ [무슨 얘기요? # say] -> dl_team_t2

=== dl_team_t2 ===
긴 침묵. # sound
team: …누구세요.
+ [하린이 남자친구예요. # say] -> dl_team_t3
+ [그 얘기가 뭔데요. # say] -> dl_team_t3

=== dl_team_t3 ===
team: 아니에요. 제가 사람을 잘못 알았네요. 회의 들어가야 해서요.
+ [통화가 끝난다 # hangup: contact.team # auto # f: heard_team_t] -> dl_end

// ───── 팀장: 내 폰으로 ─────
=== dl_team_d ===
team: 네, 박 팀장입니다.
+ [하린이 남자친구예요. # say] -> dl_team_d2

=== dl_team_d2 ===
team: 아.. 네. 하린 씨는 10월 5일 아침에 메일 한 통 보내고 그만뒀어요. 일본 간다고.
+ [그 메일, 하린이가 쓴 것 같았어요? # say] -> dl_team_mail
+ [10월 6일에는 왜 출근하라고 문자하셨어요? # say # need: knows_team_msg] -> dl_team_text
+ [전날 밤에 들었다는 게 뭐예요? # say] -> dl_team_later

=== dl_team_mail ===
team: 한 줄이었어요. 인사도 없이. 하린 씨답진 않았는데..
team: 아, 제가 그 사람을 그렇게 잘 아는 건 아니고요.
+ [10월 6일에는 왜 출근하라고 문자하셨어요? # say # need: knows_team_msg] -> dl_team_text
+ [전날 밤에 들었다는 게 뭐예요? # say] -> dl_team_later
+ [알겠습니다. # say # hangup: contact.team # f: heard_team_d] -> dl_end

=== dl_team_text ===
team: …그걸 봤어요?
team: 메일을 늦게 확인했을 거예요. 아마.
+ [통화가 끝난다 # hangup: contact.team # auto # f: heard_team_d] -> dl_end

=== dl_team_later ===
team: 지금은 사무실이에요. 여기서 할 얘기가 아니라서.
team: 저녁에 제가 걸게요.
+ [통화가 끝난다 # hangup: contact.team # auto # f: heard_team_d] -> dl_end

=== dl_team_busy ===
team: 제가 할 말은 다 했어요. 번호 지워 주세요.
+ [통화가 끝난다 # hangup: contact.team # auto # f: heard_team_busy] -> dl_end

// ───── 수리점: 하린의 폰으로 ─────
=== dl_shop_t ===
shop: 네에, 휴대폰 수리점입니다.
shop: 어, 이거 저희 임시폰 번호네? 잘 쓰고 계세요?
+ [이 폰, 하린이가 쓰던 거죠? # say] -> dl_shop_t2
+ [잘못 걸었어요. # say # hangup: contact.repair # f: heard_shop_t] -> dl_end

=== dl_shop_t2 ===
shop: 맞아요, 4월에 액정 맡기시면서 드린 거. 남자친구분이시구나.
shop: 반납은 천천히 하셔도 돼요. 가져오시면 보증금은 바로 드리고요.
+ [당분간 제가 갖고 있을게요. # say] -> dl_shop_t3

=== dl_shop_t3 ===
shop: 그러세요. 꺼 두면 배터리 상하니까 켜 놓고 쓰시고요.
+ [통화가 끝난다 # hangup: contact.repair # auto # f: heard_shop_t] -> dl_end

// ───── 수리점: 내 폰으로 ─────
=== dl_shop_d ===
shop: 네에, 휴대폰 수리점입니다.
+ [서하린 손님 일로 전화드렸어요. # say] -> dl_shop_d2

=== dl_shop_d2 ===
shop: 아, 임시폰 가져가신 분. 맡기신 폰이 부품이 늦어서 여태 못 드렸네.
shop: 요즘 통 안 오시던데, 잘 지내시죠?
+ [이 번호로 경찰이라는 사람이 전화했어요. # say # need: warned] -> dl_shop_num
+ [네, 잘 지내요. # say] -> dl_shop_fine
+ [연락이 안 돼요. # say] -> dl_shop_gone

=== dl_shop_num ===
shop: 경찰이요? 아이고, 또 그러네.
shop: 그만둔 직원이 고객 명단을 들고 나갔어요. 저희 번호가 뜨게 해 놓고 이상한 전화를 돌려요. 저도 신고했어요.
shop: 누가 폰 달라고 해도 주지 마시고, 저한테 먼저 가져오세요.
+ [알겠어요. # say # hangup: contact.repair # f: heard_shop_d] -> dl_end

=== dl_shop_fine ===
shop: 다행이네. 보시면 임시폰 좀 챙겨 오시라고 전해 주세요.
+ [네. # say # hangup: contact.repair # f: heard_shop_d] -> dl_end

=== dl_shop_gone ===
shop: 어이구. 회사 팀장님 소개로 오신 분이라, 그쪽에 한번 물어보시는 게 빠를 거예요.
+ [네. # say # hangup: contact.repair # f: heard_shop_d] -> dl_end

// ───── 지구대 ─────
=== dl_cop_t ===
officer: 지구대 윤 순경입니다.
officer: …서하린 씨?
+ [남자친구예요. 하린이가 없어졌어요. # say] -> dl_cop_adult

=== dl_cop_d ===
officer: 지구대 윤 순경입니다. 말씀하세요.
+ [여자친구가 41일째 연락이 안 돼요. # say] -> dl_cop_d2

=== dl_cop_d2 ===
officer: 서하린 씨요?
+ [이름은 아직 말 안 했는데요. # say] -> dl_cop_adult
+ [네, 맞아요. # say] -> dl_cop_adult

=== dl_cop_adult ===
officer: 그분은 성인이시고, 본인이 간다고 하고 나간 거면 저희가 실종으로 잡기가 어려워요.
officer: 9월에도 한 번.. 아닙니다.
+ [9월에 무슨 일이 있었는데요? # say] -> dl_cop_sep
+ [김 조사관이라는 분 아세요? # say # need: cop_called] -> dl_cop_kim
+ [알겠습니다. # say # hangup: contact.cop # f: heard_cop] -> dl_end

=== dl_cop_sep ===
officer: 제가 말씀드릴 사항이 아니에요. 본인이 취하하셨고요.
+ [김 조사관이라는 분 아세요? # say # need: cop_called] -> dl_cop_kim
+ [알겠습니다. # say # hangup: contact.cop # f: heard_cop] -> dl_end

=== dl_cop_kim ===
officer: 서마다 사람이 몇인데요. 제가 확인해 드릴 수 있는 게 아니에요.
officer: 필요하면 그분이 다시 연락하겠죠.
+ [통화가 끝난다 # hangup: contact.cop # auto # f: heard_cop] -> dl_end

=== dl_cop_e2 ===
officer: 아, 접수하신 분.
officer: 서하린 씨 휴대전화, 지금 갖고 계세요?
+ [네, 갖고 있어요. # say] -> dl_cop_e2a
+ [그건 왜 물어보세요? # say] -> dl_cop_e2b

=== dl_cop_e2a ===
officer: 그럼 제가 퇴근길에 들러서 받아 갈까요? 여기까지 안 오셔도 되게.
+ [아니요, 제가 갈게요. # say # hangup: contact.cop # f: heard_cop_e2] -> dl_end
+ [생각해 볼게요. # say # hangup: contact.cop # f: heard_cop_e2] -> dl_end

=== dl_cop_e2b ===
officer: 접수 건이 있으니까 여쭙는 거죠. 본인이 9월에 냈던 것도 있고..
officer: 그건 됐고요. 담당자가 연락드릴 겁니다.
+ [통화가 끝난다 # hangup: contact.cop # auto # f: heard_cop_e2] -> dl_end

=== dl_end ===
// 끊고 있던 장면으로 돌아간다
-> DONE
