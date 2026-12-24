/* 캘린더에 빨간색으로 보이는 대회 일정. 2026-12-24에 찾아 적음. 자동으로 바뀌지 않으니 새 소식이 나오면 여기를 고침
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
