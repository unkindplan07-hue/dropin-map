/* 박스별 드랍인 정보. 2026년 12월에 검색으로 찾은 내용이라 바뀌었을 수 있음.
   b번호 = data.js의 순서. p 가격(원, 없으면 "일일권 있음"만 확인), f 1이면 "부터", n 참고, t 시간, r 예약, u 찾은 곳 */
var DROPIN_AT="2026년 12월";
var DROPIN={
 b3:{"p":40000,"r":"이메일로 신청하고 승인을 받아야 해요","u":"http://crossfitzest.cafe24.com/trial-hq"}, /* CrossFit Zest */
 b11:{"u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-%EC%95%8C%EC%95%A4%EC%97%98-%EC%9A%A9%EC%82%B0-b5p8byhss19j/"}, /* CrossFit RNL YONGSAN */
 b12:{"p":30000,"r":"홈페이지나 인스타 @cfhannam","u":"https://seoulwindow.com/en/guides/korean-women-workout-trends/"}, /* CrossFit Hannam */
 b16:{"p":30000,"u":"https://www.da-gym.co.kr/detail/5faa2611cf2a1a001d936319"}, /* CrossFit Samson */
 b19:{"n":"주차 · 샤워 가능","u":"https://www.daangn.com/kr/local-profile/%EB%B6%84%EB%8B%B9-%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-%EB%9D%BC%EC%9A%B4%EC%A7%80-tmnaxkt3vakx/"}, /* CrossFit Lounge */
 b21:{"u":"https://www.da-gym.co.kr/search-result/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F"}, /* CrossFit Ananta */
 b29:{"p":25000,"n":"오픈짐도 같은 가격","u":"https://www.kilogramtribe.com/eng"}, /* CrossFit KG Tribe */
 b39:{"u":"https://www.da-gym.co.kr/search-result/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F"}, /* CrossFit Higher Gym */
 b44:{"u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-%EC%82%AC%EC%83%81-%EB%B9%A1%EC%A7%90-w4ec51te3nnq/"}, /* CrossFit Sasang */
 b47:{"u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-%EC%82%AC%EC%9A%B4%EB%93%9C%EC%9B%A8%EC%9D%B4%EB%B8%8C-svv7cs2gms9m/"}, /* CrossFit Sound Wave */
 b59:{"p":20000,"f":1,"n":"주차 · 샤워 가능","r":"네이버 예약","u":"https://www.daangn.com/kr/local-profile/%EA%B2%9F%EC%9E%87-%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-10282251/"}, /* Get It CrossFit */
 b103:{"p":20000,"u":"https://www.da-gym.co.kr/detail/595f68838ee0d60302d18619"}, /* CrossFit Respect */
 b105:{"p":25000,"n":"주차 2시간 무료","u":"https://www.da-gym.co.kr/detail/5f8f9bd0ed6374001d6ed5b1"}, /* CrossFit Pitbull */
 b106:{"p":20000,"u":"https://www.obud.co/en/schedule/8bbf46f0-12d1-4316-8ec8-ad43e03c4470"}, /* CrossFit RAON */
 b114:{"p":25000,"u":"https://www.da-gym.co.kr/detail/66520549f1dc21001dcfd62d"}, /* CrossFit KAAGO */
 b152:{"u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F2000-oug5yq3ht3zi/"}, /* CrossFit 2000 */
 b170:{"p":25000,"f":1,"u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F%ED%95%98%EC%9A%B0%EB%94%94-b1zkbrk39do6/"}, /* CrossFit Howdy */
 b196:{"u":"https://www.da-gym.co.kr/search-result/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F"}, /* Vibe On CrossFit */
 b201:{"u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-%EB%9F%B0%EC%8B%A0%EC%B4%8C-wonr2dfgursn/"}, /* CrossFit RunSinchon */
 b206:{"u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-%EC%95%8C%EC%95%A4%EC%97%98-%EC%88%98%EC%9C%A0-q99pbfo97ww3/"}, /* CrossFit RNL */
 b222:{"p":30000,"f":1,"n":"주말은 오픈짐","t":"평일 07:00 · 10:00 · 18:20 · 19:40 · 21:00","u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-%EA%B8%80%EB%9D%BC-bffi468mtgjp/"}, /* CrossFit GLA */
 b223:{"p":29000,"u":"https://www.da-gym.co.kr/detail/656448ec4ff5d4001d00bcf1"}, /* CrossFit Able */
 b230:{"p":25000,"n":"주차 2시간 무료","u":"https://www.obud.co/en/schedule/376fba57-7d0a-426b-8187-260065edf776"}, /* CrossFit Ironheart */
 b232:{"p":25000,"n":"다짐에는 22,000원으로 나와요","u":"https://www.obud.co/place/crossfit-mokdong"}, /* CrossFit Mokdong */
 b240:{"n":"처음이면 1회 체험권 25,000원부터","u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-%EC%9E%84-%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-%EC%95%84%EC%9D%B4%EC%97%A0-hukh8sk3m1cf/"}, /* CrossFit IAM */
 b246:{"u":"https://www.da-gym.co.kr/detail/65a0bd1130790a001d18b088"}, /* CrossFit GO OUT */
 b247:{"p":22000,"n":"다짐에는 20,000원으로 나와요","r":"예약하고 가야 해요","u":"https://www.obud.co/schedule/28d2b427-785c-412e-927e-96b40b05a01f"}, /* CrossFit Spring Camp */
 b251:{"p":33000,"n":"카드 · 현금 (거스름돈 없음)","r":"인스타 @crossfitsuperbomb 메시지","u":"https://www.crossfit.com/gym/34532/crossfit-superbomb"}, /* CrossFit Superbomb */
 b252:{"u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-%EB%A0%88%EB%93%9C%EC%9A%B0%EB%93%9C-b52dka2vcurk/"}, /* CrossFit Redwood */
 b260:{"u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F%ED%81%B4%EB%A1%9C%EB%B2%84-5jsqtg36by2u/"}, /* CrossFit Clover */
 b286:{"p":20000,"u":"https://www.da-gym.co.kr/detail/650808395d51b5005e1d6f4b"}, /* CrossFit KingGom */
 b288:{"p":20000,"f":1,"n":"당근에서 사면 15,000원으로 나와요","u":"https://www.daangn.com/kr/local-profile/%EC%96%B4%EB%9D%BC%EC%9A%B4%EB%93%9C-%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-%EB%8F%99%ED%83%84%EC%A0%90-%EB%8F%99%EB%84%A4%EC%97%85%EC%B2%B4-%EC%96%B4%EB%9D%BC%EC%9A%B4%EB%93%9C-%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-%EB%8F%99%ED%83%84%EC%A0%90-gbh3swsmw7f6/"}, /* Around CrossFit Dongtan */
 b298:{"p":30000,"r":"예약 없이 수업 시간에 맞춰 방문","u":"https://cfgnsl.github.io/"}, /* CFGN TRAINING */
 b299:{"u":"https://www.daangn.com/kr/local-profile/%EC%96%B4%EB%9D%BC%EC%9A%B4%EB%93%9C-%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-%EA%B0%95%EB%82%A8%EA%B0%9C%ED%8F%AC%EC%A0%90-nmpd3zr9u7wa/"}, /* 어라운드 크로스핏 강남개포점 */
 b310:{"t":"06:20~22:30","u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-%EB%8E%81%EC%8A%A4-en2k2b6vwu6n/"}, /* CrossFit Depth */
 b335:{"p":30000,"n":"주차 가능","u":"https://www.obud.co/place/ultimate-training-headbox"}, /* 얼티밋크로스핏서울대점 */
 b336:{"u":"https://www.daangn.com/kr/local-profile/%EC%96%BC%ED%8B%B0%EB%B0%8B%ED%8A%B8%EB%A0%88%EC%9D%B4%EB%8B%9D-%EC%8B%A0%EB%A6%BC%EC%A0%90-femcz1ebgcap/"}, /* 얼티밋트레이닝 신림점 */
 b375:{"p":20000,"u":"https://www.obud.co/place/crossfit-bigfoot-training-club"}, /* 크로스핏 빅풋 장안점 */
 b381:{"u":"https://www.daangn.com/kr/local-profile/%EC%96%BC%ED%8B%B0%EB%B0%8B-%ED%8A%B8%EB%A0%88%EC%9D%B4%EB%8B%9D-%EC%9D%B4%EC%88%98-y1p59hypc4so/"}, /* 얼티밋트레이닝 이수점 */
 b394:{"p":30000,"n":"다짐에서 사면 24,000원으로 나와요","u":"https://www.da-gym.co.kr/detail/595d12ae4f99d63fd42d9296"}, /* CrossFit SteamPunk (신촌) */
 b406:{"p":25000,"f":1,"u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F%EA%B0%95%EB%82%A8-%EB%B0%98%ED%8F%AC-regxiaq3ub31/"}, /* 크로스핏강남반포 */
 b409:{"u":"https://www.da-gym.co.kr/search-result/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F"}, /* 크로스핏 슈퍼스타 */
 b428:{"u":"https://www.daangn.com/kr/local-profile/%EB%8B%B9%EA%B7%BC-%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-%ED%9E%99%EC%8A%A4%ED%84%B0-13669511/"}, /* 크로스핏 힙스터 */
 b459:{"p":20000,"u":"https://www.da-gym.co.kr/detail/5a56f04787a0f1393db3fda0"}, /* 크로스핏 빅풋 계양 */
 b461:{"p":20000,"f":1,"n":"드랍인 환영. 크로스핏이 처음이면 첫 1회 무료체험","u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-%EB%B9%85%ED%92%8B-%ED%9A%A8%EC%84%B1%EC%A0%90-o6pvihhvdb42/"}, /* 크로스핏 빅풋 효성점 */
 b486:{"p":20000,"f":1,"u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-%EC%98%81%EC%A2%85-%ED%95%98%EB%8A%98%EB%8F%84%EC%8B%9C-76hd9g1diiqm/"}, /* 크로스핏 영종 하늘도시 */
 b515:{"p":25000,"n":"당일 등록하고 바로 운동할 수 있어요","t":"10:00~22:00 (마지막 주 토요일 휴무)","u":"https://www.da-gym.co.kr/detail/63f3a46c7077ec001d4c2309"}, /* CrossFit Become Better */
 b536:{"p":25000,"f":1,"n":"크로스핏 경험자용","u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F%EB%B9%85%ED%92%8B-%EC%A4%91%EB%8F%99%EC%A0%90-%EB%8F%99%EB%84%A4%EC%97%85%EC%B2%B4-%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F%EB%B9%85%ED%92%8B-%EC%A4%91%EB%8F%99%EC%A0%90-itntncazbdvt/"}, /* 크로스핏 빅풋 중동점 */
 b538:{"p":25600,"n":"할인 전후 가격이 섞여 있을 수 있어요","u":"https://www.da-gym.co.kr/search-result/%EB%B6%80%EC%B2%9C%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F"}, /* 크로스핏 웨이브 */
 b555:{"u":"https://www.da-gym.co.kr/search-result/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F"}, /* 크로스핏 토르 */
 b577:{"u":"https://www.da-gym.co.kr/search-result/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F"}, /* 크로스핏 엘리펀트 */
 b580:{"p":20000,"f":1,"n":"드랍인 · 1일 체험 환영","u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-%ED%95%B4%EC%B9%98-%EC%84%A0%EB%B6%80%EC%A0%90-g5kzoibbajwk/"}, /* 크로스핏 해치 선부점 */
 b608:{"u":"https://www.daangn.com/kr/local-profile/%ED%94%BC%EC%A7%80%EC%BB%AC%EA%B7%B8%EB%9D%BC%EC%9A%B4%EB%93%9C-%EC%9A%A9%EC%9D%B8%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-6qb3keyzu3tf/"}, /* 피지컬그라운드 용인크로스핏 */
 b626:{"u":"https://www.da-gym.co.kr/search-result/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F"}, /* 크로스핏오짐 */
 b634:{"n":"처음이면 무료체험","u":"https://www.daangn.com/kr/local-profile/%ED%94%8C%EB%9E%AB-%ED%8A%B8%EB%A0%88%EC%9D%B4%EB%8B%9D-nzcv6cx7cruk/"}, /* 크로스핏 플랫 */
 b659:{"u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-%EB%82%AD%EB%A7%8C-%ED%8A%B8%EB%9D%BC%EC%9D%B4%EB%B8%8C-y2gvvnipa3oz/"}, /* 크로스핏 낭만 트라이브 */
 b704:{"p":25000,"u":"https://www.da-gym.co.kr/detail/5ffd717ccf2a1a001d9ab3db"}, /* 크로스핏 불칸 */
 b749:{"p":20000,"f":1,"n":"당근에는 주소가 북구 운암동으로 나와요. 가기 전에 위치를 확인하세요","u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F%EC%BA%A0%ED%94%84-13753222/"}, /* 크로스핏 캠프 */
 b753:{"u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F%ED%8C%90-%EC%83%81%EB%AC%B4%EC%A0%90-1795321/"}, /* 크로스핏판 상무점 */
 b759:{"p":20000,"f":1,"u":"https://daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-%EB%9F%AC%ED%94%84-4m1ud33tdfeb/"}, /* 크로스핏 러프 */
 b760:{"u":"https://www.daangn.com/kr/local-profile/%EB%AA%A9%ED%8F%AC%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-%ED%8C%80%EB%8D%B0%EB%B9%8C1%ED%98%B8%EC%A0%90-aes299tgwkpk/"}, /* 크로스핏 팀데빌 1호점 */
 b783:{"n":"토요일 · 공휴일은 오픈짐만","u":"https://www.daangn.com/kr/local-profile/%EB%A0%9B%EC%B8%A0%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-gqqq6e6j3hg3/"}, /* 렛츠크로스핏 */
 b789:{"u":"https://www.da-gym.co.kr/search-result/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F"}, /* 크로스핏바로 신호점 */
 b790:{"p":25000,"n":"당근에는 20,000원부터로 나와요. 1층 크로스핏, 2층 하이록스","u":"https://www.obud.co/en/place/crossfit-sechan-myeongji"}, /* 크로스핏세찬 명지점 */
 b812:{"u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-%EC%84%B8%EC%B0%AC-%EB%8C%80%EC%8B%A0%EC%A0%90-mzwj9xcouy4p/"}, /* 크로스핏세찬 대신점 */
 b816:{"u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-%EB%A7%A4%EA%B7%B8%EB%84%98-6j68h4ijzh29/"}, /* 크로스핏 매그넘 */
 b836:{"u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-%EC%9D%B4%EA%B3%B5-9fwvr22gmdcr/"}, /* 크로스핏이공 세천 */
 b847:{"u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-rxd-%EB%8F%99%EB%84%A4%EC%97%85%EC%B2%B4-%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F-rxd-10419370/"}, /* 크로스핏RXD */
 b849:{"u":"https://www.daangn.com/kr/local-profile/%ED%81%AC%EB%A1%9C%EC%8A%A4%ED%95%8F%EB%B9%8C%EB%A6%AC%EB%B2%84%EB%B8%94-dvt1x5qv58ek/"}, /* 리복크로스핏빌리버블 울산 */
 b918:{"n":"일요일 휴무","u":"https://www.daangn.com/kr/local-profile/233019/"}, /* 브리즈크로스핏 */
 b923:{"p":30000,"n":"하이록스 수업도 있어요","u":"https://obud.co/en/place/crossfit-gla-airport"} /* 크로스핏글라 공항점 */
};
