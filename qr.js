/* 박스에 붙인 QR의 확인 값. QR 속 암호 자체는 여기에 적지 않아요 (이 파일은 누구나 볼 수 있음).
   h: QR 속 글자를 sha256으로 바꾼 값. t: 연습용이면 1 (위치를 확인하지 않음). 새로 만드는 법: tools/qr/README.md */
var QRK=[
 {b:"b235",h:"918ef1c11917e5641ff34a8728dd770b7736f061e609394406012d4ae87e2a5e"},       /* CrossFit Shut Up and Go */
 {b:"b235",h:"7e71f1b8f6524c04810fc3eb77849d9980563b35f06385bc17c6267a1da5a4ac",t:1}    /* 연습용 */
];
