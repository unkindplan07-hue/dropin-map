# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
크로스핏을 하는 사람. 가장 중요한 사용자가 드랍인할 곳을 찾는 사람인지, 여러 박스를 다니며 기록하는 사람인지는 **아직 정하지 않음**.

## Product Purpose
한국의 크로스핏 박스를 지도에서 찾고, 드랍인 정보를 확인하고, 다녀온 곳과 운동을 기록한다.

## Operating Context
휴대폰에서 주로 쓴다. 브라우저로 열거나 홈 화면에 설치해서 쓴다(PWA). 인터넷이 없어도 저장된 지도와 기록은 열린다.

## Capabilities and Constraints
- 탭 5개: 찾기(지도), 캘린더, 주절주절(게시판), 내 기록, 내 정보. 회원 정보와 설정은 내 정보에 있다.
- 시작 화면: 앱을 열면 이름이 나왔다가 사라지고 찾기 탭이 나온다. 공유된 글 주소로 들어오면 건너뛴다.
- 빌드 과정이 없는 HTML, CSS, JavaScript. GitHub Pages로 배포한다.
- 앱 파일을 바꾸면 `sw.js`의 버전도 올려야 휴대폰에 새 화면이 나온다.
- 회원제(`acct.js`, `login.html`): `fb.js`의 `login`이 `"test"`면 `?login=1`로 연 휴대폰만, `"on"`이면 모두 로그인해야 쓴다. 켤 때 `firestore.rules`의 `guest()`도 `false`로 바꾼다.
- 기록은 휴대폰 안에 저장되고, 로그인하면 계정(`users/{uid}/data`)에도 저장된다. 모두의 맛집과 주절주절은 Firebase를 쓴다.

## Brand Commitments
- 앱 이름: **DROP IN THE BOX** (주인이 정함). 설치 이름과 페이지 제목도 같다.
- 화면 글은 쉬운 한국어 존댓말(~요)로 쓴다.
- 밝은 화면과 어두운 화면을 모두 지원한다.
