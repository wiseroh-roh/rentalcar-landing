'use strict';

/*
 * 차량 가격 데이터 (제조사 한국 공식 사이트에서 확인)
 * 모델: [이름, 차종, 가격(만원), 옵션]
 *   차종: small 경차·소형 / sedan 세단·쿠페 / suv SUV / van 승합 / truck 화물·픽업
 *   가격: null이면 공식 사이트 화면에서 가격을 확인하지 못한 모델 → "가격 문의"로 표시
 *   옵션: 'ev' 전기차, 'fixed' 시작가가 아니라 해당 모델에 표시된 가격 (함께 쓸 때는 'ev fixed')
 * 가격이 바뀌면 숫자와 CARS_CHECKED_ON을 함께 고친다.
 */
const CARS_CHECKED_ON = '2026.12.28';

const BRANDS = [
  { name: '현대', origin: 'kr', url: 'https://www.hyundai.com/kr/ko/e/all-vehicles', models: [
    ['캐스퍼', 'small', 1546], ['캐스퍼 일렉트릭', 'small', 2847, 'ev'],
    ['아반떼', 'sedan', 2398], ['아반떼 하이브리드', 'sedan', 2942], ['아반떼 N', 'sedan', 3564],
    ['쏘나타', 'sedan', 2876], ['쏘나타 하이브리드', 'sedan', 3328],
    ['그랜저', 'sedan', 4245], ['그랜저 하이브리드', 'sedan', 4833],
    ['아이오닉 6', 'sedan', 4856, 'ev'], ['아이오닉 6 N', 'sedan', 7990, 'ev'],
    ['베뉴', 'suv', 1994], ['코나', 'suv', 2393], ['코나 하이브리드', 'suv', 2938], ['코나 일렉트릭', 'suv', 4152, 'ev'],
    ['투싼', 'suv', 3140], ['투싼 하이브리드', 'suv', 3615], ['싼타페', 'suv', 3856], ['싼타페 하이브리드', 'suv', 4214],
    ['팰리세이드', 'suv', 4478], ['팰리세이드 하이브리드', 'suv', 5077],
    ['아이오닉 5', 'suv', 4735, 'ev'], ['아이오닉 5 N', 'suv', 7879, 'ev'], ['아이오닉 9', 'suv', 6759, 'ev'], ['넥쏘 (수소)', 'suv', 7647],
    ['스타리아', 'van', 3259], ['스타리아 하이브리드', 'van', 3625], ['스타리아 일렉트릭', 'van', 5792, 'ev'],
    ['스타리아 라운지', 'van', 4772], ['스타리아 라운지 하이브리드', 'van', 4499], ['스타리아 라운지 일렉트릭', 'van', 6359, 'ev'],
    ['스타리아 리무진 하이브리드', 'van', 5980], ['스타리아 리무진 일렉트릭', 'van', 8482, 'ev'],
    ['포터 II', 'truck', 2196], ['포터 II 일렉트릭', 'truck', 4390, 'ev'], ['ST1', 'truck', 5738, 'ev'],
  ] },
  { name: '기아', origin: 'kr', url: 'https://www.kia.com/kr/vehicles', models: [
    ['모닝', 'small', 1386], ['레이', 'small', 1480], ['레이 EV', 'small', 2807, 'ev'],
    ['K5', 'sedan', 2763], ['K8', 'sedan', 3731], ['K9', 'sedan', 6034], ['EV4', 'sedan', 4042, 'ev'], ['EV4 GT', 'sedan', 5517, 'ev'],
    ['셀토스', 'suv', 2575], ['니로', 'suv', 2927], ['스포티지', 'suv', 2944], ['쏘렌토', 'suv', 3641],
    ['EV3', 'suv', 3995, 'ev'], ['EV3 GT', 'suv', 5375, 'ev'], ['EV5', 'suv', 4183, 'ev'], ['EV5 GT', 'suv', 5684, 'ev'],
    ['EV6', 'suv', 4360, 'ev'], ['EV6 GT', 'suv', 7321, 'ev'], ['EV9', 'suv', 6197, 'ev'], ['EV9 GT', 'suv', 8474, 'ev'],
    ['카니발', 'van', 3686], ['카니발 하이리무진', 'van', 6724], ['PV5 패신저', 'van', 4590, 'ev'], ['PV5 프라임', 'van', 4945, 'ev'],
    ['타스만', 'truck', 3500], ['봉고Ⅲ 트럭', 'truck', 2045], ['봉고Ⅲ EV', 'truck', 4345, 'ev'],
    ['PV5 카고 컴팩트', 'truck', 4100, 'ev'], ['PV5 카고 롱', 'truck', 4250, 'ev'], ['PV5 카고 하이루프', 'truck', 4790, 'ev'], ['PV5 오픈베드', 'truck', 4395, 'ev'],
  ] },
  { name: '제네시스', origin: 'kr', url: 'https://www.genesis.com/kr/ko/models.html', models: [
    ['G70', 'sedan', 4550], ['G70 슈팅 브레이크', 'sedan', 4748], ['G80', 'sedan', 6185], ['일렉트리파이드 G80', 'sedan', 8479, 'ev'],
    ['G90', 'sedan', 9748], ['G90 롱휠베이스', 'sedan', 16769],
    ['GV60', 'suv', 6490, 'ev'], ['GV60 마그마', 'suv', 9788, 'ev'], ['GV70', 'suv', 5473], ['일렉트리파이드 GV70', 'suv', 7580, 'ev'],
    ['GV80', 'suv', 6985], ['GV80 쿠페', 'suv', 8270], ['GV90', 'suv', 13950, 'ev'], ['GV90 네오룬', 'suv', 18990, 'ev'],
  ] },
  { name: 'KGM', origin: 'kr', url: 'https://www.kg-mobility.com/pr/model', models: [
    ['티볼리', 'suv', 2097], ['토레스', 'suv', 2996], ['토레스 하이브리드', 'suv', 3302], ['토레스 EVX', 'suv', 4602, 'ev'],
    ['액티언', 'suv', 3617], ['액티언 하이브리드', 'suv', 3895], ['렉스턴 PHEV', 'suv', 4390],
    ['무쏘', 'truck', 3040], ['무쏘 EV', 'truck', 4850, 'ev'], ['토레스 밴', 'truck', 2815], ['토레스 EVX 밴', 'truck', 4520, 'ev'],
  ] },
  { name: '르노코리아', origin: 'kr', url: 'https://www.renault.co.kr/', models: [
    ['아르카나', 'suv', 2677], ['그랑 콜레오스', 'suv', 3581], ['필랑트', 'suv', 4394.9],
  ] },
  { name: '쉐보레', origin: 'kr', url: 'https://www.chevrolet.co.kr/e-catalog-price-list', models: [
    ['트레일블레이저', 'suv', 2796], ['트랙스 크로스오버', 'suv', 2199],
  ] },
  // BMW: 공식 가격표(2026년 12월)의 모델별 최저가
  { name: 'BMW', origin: 'import', url: 'https://www.bmw.co.kr/ko/all-models.html', models: [
    ['1시리즈', 'small', 4950], ['2시리즈 그란 쿠페', 'sedan', 5110], ['2시리즈 액티브 투어러', 'small', 5190], ['3시리즈', 'sedan', 6080],
    ['4시리즈', 'sedan', 6990], ['5시리즈', 'sedan', 7200], ['7시리즈', 'sedan', 16190], ['i4', 'sedan', 7910, 'ev'], ['i5', 'sedan', 8490, 'ev'],
    ['i7', 'sedan', 16990, 'ev'], ['Z4', 'sedan', 7810], ['X1', 'suv', 6040], ['X2', 'suv', 7070], ['X3', 'suv', 7040], ['X5', 'suv', 11920],
    ['X6', 'suv', 12930], ['X7', 'suv', 15470], ['XM', 'suv', 23140], ['iX1', 'suv', 6480, 'ev'], ['iX2', 'suv', 6770, 'ev'], ['iX3', 'suv', 8760, 'ev'], ['iX', 'suv', 12680, 'ev'],
  ] },
  // 벤츠: 공식 가격표(2026.12.02)에서 가장 최신 연식의 최저가. EQS 세단은 가격표에 없음
  { name: '메르세데스-벤츠', origin: 'import', url: 'https://www.mercedes-benz.co.kr/passengercars/models/price-list.html', models: [
    ['A-Class', 'small', 4870], ['CLA', 'sedan', 5990], ['C-Class', 'sedan', 6510], ['E-Class', 'sedan', 7750], ['S-Class', 'sedan', 15400],
    ['마이바흐 S-Class', 'sedan', 31700], ['EQE', 'sedan', 11000, 'ev'], ['EQS', 'sedan', null, 'ev'], ['CLE 쿠페', 'sedan', 7760], ['CLE 카브리올레', 'sedan', 8410],
    ['AMG GT', 'sedan', 14950], ['AMG SL', 'sedan', 16180], ['GLA', 'suv', 7080], ['GLB', 'suv', 7200], ['GLB 일렉트릭', 'suv', 6990, 'ev'],
    ['GLC', 'suv', 7700], ['GLC 쿠페', 'suv', 8660], ['GLE', 'suv', 13670], ['GLE 쿠페', 'suv', 14080], ['GLS', 'suv', 15200],
    ['G-Class', 'suv', 19490], ['G-Class 일렉트릭', 'suv', 21610, 'ev'], ['EQA', 'suv', 7080, 'ev'], ['EQB', 'suv', 7880, 'ev'],
    ['EQE SUV', 'suv', 10600, 'ev'], ['EQS SUV', 'suv', 16600, 'ev'], ['V-Class', 'van', 12400],
  ] },
  { name: '아우디', origin: 'import', url: 'https://www.audi.co.kr/ko/models/', models: [
    ['A3', 'sedan', null], ['A5', 'sedan', null], ['A6', 'sedan', null], ['A8', 'sedan', null], ['A6 e-tron', 'sedan', null, 'ev'], ['e-tron GT', 'sedan', null, 'ev'],
    ['Q3', 'suv', null], ['Q5', 'suv', null], ['Q7', 'suv', null], ['Q8', 'suv', null], ['Q4 e-tron', 'suv', null, 'ev'],
  ] },
  { name: '테슬라', origin: 'import', url: 'https://www.tesla.com/ko_kr', models: [
    ['Model 3', 'sedan', 4699, 'ev'], ['Model Y', 'suv', 4999, 'ev'], ['Model Y L', 'suv', 7299, 'ev'], ['사이버트럭', 'truck', null, 'ev'],
  ] },
  { name: '볼보', origin: 'import', url: 'https://www.volvocars.com/kr/', models: [
    ['S90', 'sedan', 6530], ['ES90', 'sedan', 7294, 'ev'], ['V60 크로스컨트리', 'sedan', null],
    ['EX30', 'suv', 3991, 'ev'], ['XC40', 'suv', null], ['XC60', 'suv', null], ['XC90', 'suv', 8820], ['EX90', 'suv', 10620, 'ev'],
  ] },
  { name: '렉서스', origin: 'import', url: 'https://www.lexus.co.kr/', models: [
    ['ES 350e', 'sedan', 7160, 'ev'], ['LS', 'sedan', null], ['UX', 'suv', null], ['NX 350h', 'suv', 7713, 'fixed'],
    ['RX 350h', 'suv', 9870, 'fixed'], ['RZ 500e', 'suv', 8240, 'ev fixed'], ['LX 700h VIP', 'suv', 19610, 'fixed'], ['LM', 'van', null],
  ] },
  { name: '토요타', origin: 'import', url: 'https://www.toyota.co.kr/', models: [
    ['캠리', 'sedan', 4843], ['크라운', 'sedan', 5963], ['프리우스', 'sedan', null], ['GR86', 'sedan', 4420, 'fixed'],
    ['RAV4 하이브리드', 'suv', 4990], ['RAV4 PHEV', 'suv', 6250], ['하이랜더', 'suv', 7513, 'fixed'], ['시에나', 'van', 7630], ['알파드', 'van', 8790],
  ] },
  { name: '폭스바겐', origin: 'import', url: 'https://www.volkswagen.co.kr/ko/models.html', models: [
    ['골프', 'small', 4007], ['골프 GTI', 'small', 5275], ['ID.4', 'suv', 5299, 'ev'], ['ID.5', 'suv', 5299, 'ev'], ['아틀라스', 'suv', 6904], ['투아렉', 'suv', 10835.3],
  ] },
  { name: 'BYD', origin: 'import', url: 'https://www.bydauto.kr/', models: [
    ['돌핀', 'small', 2450, 'ev'], ['씰', 'sedan', 3990, 'ev'], ['아토 3 플러스', 'suv', 3490, 'ev'], ['씨라이언 7', 'suv', 4490, 'ev'], ['씨라이언 6 DM-i', 'suv', 3750],
  ] },
  // MINI: 공식 모델별 가격표(27년식)의 최저가
  { name: 'MINI', origin: 'import', url: 'https://www.mini.co.kr/ko_KR/home/Product-Information-KR.html', models: [
    ['쿠퍼', 'small', 3630], ['쿠퍼 5도어', 'small', 3760], ['쿠퍼 컨버터블', 'small', 4920], ['일렉트릭 쿠퍼', 'small', 5250, 'ev'],
    ['컨트리맨', 'suv', 4620], ['일렉트릭 컨트리맨', 'suv', 5890, 'ev'], ['일렉트릭 에이스맨', 'suv', 4980, 'ev'],
  ] },
  { name: '폴스타', origin: 'import', url: 'https://www.polestar.com/kr/', models: [
    ['폴스타 2', 'sedan', 4390, 'ev'], ['폴스타 3', 'suv', 7790, 'ev'], ['폴스타 4 쿠페', 'suv', 6690, 'ev'], ['폴스타 5', 'sedan', null, 'ev'],
  ] },
  { name: '푸조', origin: 'import', url: 'https://www.epeugeot.co.kr/', models: [
    ['308 스마트 하이브리드', 'small', 3990], ['408 스마트 하이브리드', 'sedan', 4390], ['3008 스마트 하이브리드', 'suv', 4490], ['5008 스마트 하이브리드', 'suv', 5590],
  ] },
  { name: '지프', origin: 'import', url: 'https://www.jeep.co.kr/', models: [
    ['랭글러', 'suv', 7570], ['그랜드 체로키 L', 'suv', 11490], ['글래디에이터', 'truck', 8510],
  ] },
  { name: '랜드로버', origin: 'import', url: 'https://www.landroverkorea.co.kr/', models: [
    ['레인지로버', 'suv', 24970], ['레인지로버 스포츠', 'suv', 13800], ['레인지로버 벨라', 'suv', 9530], ['레인지로버 이보크', 'suv', 7720],
    ['디펜더 90', 'suv', 11280], ['디펜더 110', 'suv', 11800], ['디스커버리', 'suv', 13070],
  ] },
  { name: '포르쉐', origin: 'import', url: 'https://www.porsche.com/korea/ko/models/', models: [
    ['718 카이맨 GTS 4.0', 'sedan', 13050], ['911 카레라 GTS', 'sedan', 24730], ['타이칸', 'sedan', 13460, 'ev'], ['파나메라 4', 'sedan', 18470],
    ['마칸 4 일렉트릭', 'suv', 11240, 'ev'], ['카이엔 일렉트릭', 'suv', 14370, 'ev'],
  ] },
  { name: '캐딜락', origin: 'import', url: 'https://www.cadillac.co.kr/suvs/escalade', models: [
    ['에스컬레이드', 'suv', 16850], ['에스컬레이드 ESV', 'suv', 19050],
  ] },
  { name: '마세라티', origin: 'import', url: 'https://www.maserati.com/kr/ko', models: [
    ['그레칼레', 'suv', null], ['그란투리스모', 'sedan', null], ['그란카브리오', 'sedan', null],
  ] },
];
