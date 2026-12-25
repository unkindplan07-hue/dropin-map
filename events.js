/* 대회 일정. 달력에는 k가 "접수"인 신청일만 빨갛게 나오고, 나머지는 목록에서 고른 것만 나옴. 2026-12-24에 찾아 적음. 자동으로 바뀌지 않으니 새 소식이 나오면 여기를 고침
   n: 이름   k: 접수·예선·본선·대회   from, to: 한국 날짜(해외 온라인 경기는 한국 시간으로 바꿔 적음. 현장 대회는 그곳 날짜)
   w: 장소   s: 설명   url: 공식 페이지   no:1 = 공식 발표로 확인하지 못함(확인 필요로 표시)
   long:1 = 기간이 너무 길어 달력에는 칠하지 않고 목록에만 보임 */
var EVENTS=[
 {n:"진안고원 크로스핏 대회",k:"대회",from:"2026-05-29",to:"2026-05-31",w:"전북 진안",s:"지난 대회예요. 2027년 날짜는 아직 못 찾았어요",url:"https://www.thefairnews.co.kr/news/articleView.html?idxno=78445"},
 {n:"완도 청해진 크로스핏 대회",k:"대회",from:"2026-07-11",to:"2026-07-12",w:"전남 완도",s:"지난 대회예요. 2027년 날짜는 아직 못 찾았어요",url:"https://www.etoday.co.kr/news/view/2601839"},
 {n:"하이록스 서울",k:"대회",from:"2026-11-13",to:"2026-11-15",w:"고양 킨텍스",s:"지난 대회예요",url:"https://www.koreaherald.com/article/10949832"},
 {n:"크로스핏 오픈 접수 시작",k:"접수",from:"2027-01-08",to:"2027-01-08",w:"온라인",s:"새벽 5시쯤 열려요 (미국 1월 7일 낮 12시)",url:"https://games.crossfit.com/open/overview"},
 {n:"파이스트 쓰로다운 개인 예선",k:"예선",from:"2027-01-20",to:"2027-01-26",w:"온라인",s:"접수 시작일은 아직 못 찾았어요",url:"https://thebarbellspin.com/crossfit-games/how-to-qualify-for-the-2027-far-east-throwdown-new-3-stage-path-for-individuals/",no:1},
 {n:"하이록스 오사카",k:"대회",from:"2027-01-21",to:"2027-01-24",w:"일본 오사카",s:"25일까지로 적힌 곳도 있어요",url:"https://hyrox.com/event/byd-hyrox-osaka/"},
 {n:"하이록스 방콕",k:"대회",from:"2027-02-11",to:"2027-02-14",w:"태국 방콕",s:"",url:"https://hyrox.com/event/hyrox-bangkok/"},
 {n:"크로스핏 오픈 27.1",k:"예선",from:"2027-02-18",to:"2027-02-23",w:"온라인·가까운 박스",s:"18일 새벽 5시 공개, 23일 오전 10시 기록 마감",url:"https://games.crossfit.com/open/schedule"},
 {n:"크로스핏 오픈 27.2",k:"예선",from:"2027-02-25",to:"2027-03-02",w:"온라인·가까운 박스",s:"25일 새벽 5시 공개, 2일 오전 10시 기록 마감",url:"https://games.crossfit.com/open/schedule"},
 {n:"크로스핏 오픈 27.3",k:"예선",from:"2027-03-04",to:"2027-03-09",w:"온라인·가까운 박스",s:"4일 새벽 5시 공개, 9일 오전 10시 기록 마감",url:"https://games.crossfit.com/open/schedule"},
 {n:"파이스트 쓰로다운 팀 예선",k:"예선",from:"2027-03-08",to:"2027-03-17",w:"온라인",s:"접수 시작일은 아직 못 찾았어요",url:"https://thebarbellspin.com/crossfit-games/how-to-qualify-for-the-2027-far-east-throwdown-new-3-stage-path-for-individuals/",no:1},
 {n:"하이록스 타이베이",k:"대회",from:"2027-03-12",to:"2027-03-14",w:"대만 타이베이",s:"",url:"https://hyrox.com/find-my-race/",no:1},
 {n:"크로스핏 쿼터파이널 접수 시작",k:"접수",from:"2027-03-16",to:"2027-03-16",w:"온라인",s:"새벽 4시에 열려요. 예선도 이날 바로 시작해요",url:"https://games.crossfit.com/quarterfinals/overview"},
 {n:"크로스핏 쿼터파이널",k:"예선",from:"2027-03-16",to:"2027-03-23",w:"온라인·가까운 박스",s:"개인·연령별. 접수도 첫날 새벽 4시에 열리고 23일 새벽 4시에 끝나요",url:"https://games.crossfit.com/quarterfinals/overview"},
 {n:"크로스핏 팀 예선 기간",k:"예선",from:"2027-03-22",to:"2027-06-13",w:"나라별 현장 대회",s:"대회마다 날짜가 달라요. 기간이 길어 달력에는 칠하지 않았어요",url:"https://games.crossfit.com/article/the-2027-team-qualifiers-a-new-addition-to-the-crossfit-games-season",long:1},
 {n:"하이록스 나고야",k:"대회",from:"2027-04-16",to:"2027-04-18",w:"일본 나고야",s:"",url:"https://hyrox.com/find-my-race/"},
 {n:"파이스트 쓰로다운",k:"본선",from:"2027-05-07",to:"2027-05-09",w:"부산",s:"크로스핏 게임즈로 가는 아시아 세미파이널",url:"https://games.crossfit.com/semifinals/schedule"},
 {n:"하이록스 인천",k:"대회",from:"2027-05-13",to:"2027-05-16",w:"인천 송도컨벤시아",s:"매진이라는 곳과 판매 전이라는 곳이 있어요. 표는 공식 페이지에서 확인하세요",url:"https://hyrox.com/event/hyrox-incheon/"},
 {n:"하이록스 세계 선수권",k:"본선",from:"2027-06-10",to:"2027-06-13",w:"홍콩",s:"출전권을 딴 선수만 나가요",url:"https://hyrox.com/event/puma-hyrox-world-championships-hong-kong/"},
 {n:"크로스핏 온라인 세미파이널",k:"예선",from:"2027-06-18",to:"2027-06-22",w:"온라인",s:"개인. 18일 새벽 4시부터 22일 새벽 4시까지",url:"https://games.crossfit.com/rules"},
 {n:"크로스핏 연령별 세미파이널",k:"예선",from:"2027-06-25",to:"2027-06-29",w:"온라인",s:"25일 새벽 4시부터 29일 새벽 4시까지",url:"https://games.crossfit.com/rules"},
 {n:"크로스핏 게임즈",k:"본선",from:"2027-07-29",to:"2027-08-01",w:"스페인 팜플로나",s:"관람표는 1월 판매 예정이고 날짜는 아직 안 나왔어요",url:"https://games.crossfit.com/finals/overview"}
];
/* 히어로 와드 날. 목록에서 고른 것만 달력에 파란색으로 나옴. 해가 바뀌어도 매년 저절로 나옴. 2026-12-25에 찾아 확인한 날짜만 적음
   d: 매년 같은 날(월-일), "mem" = 미국 메모리얼 데이(5월 마지막 월요일)
   k: "하는 날" = 그날 모여서 하는 와드, "추모일" = 기리는 분이 돌아가신 날   n: 와드   s: 뜻   w: 내용   url: 출처 */
var HERODAYS=[
 {d:"02-04",k:"추모일",n:"네이트 Nate",s:"2008년 전사한 미 해군 특수부대원 네이트 하디를 기려요",w:"20분 동안 최대한 많이: 머슬업 2, 물구나무 푸시업 4, 케틀벨 스윙 8",url:"https://www.crossfit.com/heroes"},
 {d:"02-20",k:"추모일",n:"디티 DT",s:"2009년 전사한 미 공군 하사 티머시 데이비스를 기려요",w:"5라운드: 데드리프트 12, 행 파워 클린 9, 푸시 저크 6",url:"https://www.crossfit.com/heroes/dt-workout"},
 {d:"mem",k:"하는 날",n:"머프 Murph · 메모리얼 데이",s:"미국 현충일이에요. 이날 머프를 하는 것이 전통이에요",w:"1마일 달리기, 턱걸이 100, 푸시업 200, 스쿼트 300, 1마일 달리기",url:"https://www.crossfit.com/heroes"},
 {d:"06-06",k:"하는 날",n:"머프 Murph · 현충일",s:"현충일에 머프를 하는 한국 박스가 있어요. 박스마다 다르니 확인해 보세요",w:"1마일 달리기, 턱걸이 100, 푸시업 200, 스쿼트 300, 1마일 달리기",url:"https://linko.my/center/crossfit-mokdong/"},
 {d:"06-24",k:"추모일",n:"로레도 Loredo",s:"2010년 전사한 미 육군 하사 에드와르도 로레도를 기려요",w:"6라운드: 스쿼트 24, 푸시업 24, 워킹 런지 24, 400m 달리기",url:"https://wodwell.com/wod/loredo/"},
 {d:"06-28",k:"추모일",n:"머프 Murph · 제이티 JT",s:"2005년 같은 작전에서 전사한 마이클 머피 대위와 제프 테일러를 기려요",w:"제이티는 21-15-9회: 물구나무 푸시업, 링 딥, 푸시업",url:"https://www.navy.mil/MEDAL-OF-HONOR-RECIPIENT-MICHAEL-P-MURPHY/"},
 {d:"06-30",k:"추모일",n:"핫샷 19 Hotshots 19",s:"2013년 미국 애리조나 산불을 끄다 숨진 소방관 19명을 기려요",w:"6라운드: 스쿼트 30, 파워 클린 19, 스트릭트 풀업 7, 400m 달리기",url:"https://www.crossfit.com/heroes"},
 {d:"08-02",k:"추모일",n:"루스 Luce",s:"2009년 전사한 미 육군 대위 로널드 루스를 기려요",w:"조끼 입고 3라운드: 1km 달리기, 머슬업 10, 스쿼트 100",url:"https://www.crossfit.com/heroes"},
 {d:"09-11",k:"하는 날",n:"9/11 추모 와드",s:"2001년 9·11 테러 희생자와 소방관을 기려요. 공식 히어로 와드는 아니고 박스마다 내용이 달라요",w:"흔한 구성: 2001m 달리기나 로잉, 여러 동작 11회씩",url:"https://swolverine.com/en-ca/blogs/blog/9-11-tribute-wod"},
 {d:"11-11",k:"하는 날",n:"채드 Chad 1000x",s:"미국 재향군인의 날에 매년 해요. 네이비실 채드 윌킨슨을 기리고 마음 건강을 응원해요",w:"배낭 메고 박스 스텝업 1,000회",url:"https://www.crossfit.com/chad-hero-workout"},
 {d:"12-11",k:"추모일",n:"배저 Badger",s:"2007년 전사한 미 해군 상사 마크 카터를 기려요",w:"3라운드: 스쿼트 클린 30, 풀업 30, 800m 달리기",url:"https://www.crossfit.com/heroes"}
];
