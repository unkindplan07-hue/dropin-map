/* 맛집을 앱 안에서 같이 보는 기능의 Firebase 연결. 둘 다 비어 있으면 이 기능은 앱에 나오지 않음
   key: 웹 API 키   project: 프로젝트 ID   (Firebase 콘솔 → 프로젝트 설정 → 일반)
   두 값은 원래 공개되는 값이고 비밀번호가 아님. 실제 보호는 firestore.rules가 함. 비밀번호나 서비스 계정 키는 여기에 절대 적지 않기 */
var FB={key:"AIzaSyC1rBNAyUyFs5cWYpz1twkGIIDOm5q571Q",project:"dropinthebox-3eadc",
  /* 회원제. login: "" 꺼짐, "test" 주소 뒤에 ?login=1을 붙여 연 휴대폰만, "on" 모두에게
     아래 값이 비어 있으면 그 단추가 안 나옴. 모두 공개되는 값이고, 비밀 값(Client Secret)은 절대 적지 않기
     gid: 구글 웹 클라이언트 ID   aid: 애플 Services ID   kid: 카카오 REST API 키   nid: 네이버 Client ID
     api: 카카오·네이버를 확인해 주는 서버 주소 (server/login-worker.js) */
  login:"test",gid:"116143308694-p1mh9v7040c56sbfbk256kddmhubrvgr.apps.googleusercontent.com",aid:"",kid:"",nid:"",api:""};
