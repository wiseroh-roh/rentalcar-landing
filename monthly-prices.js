'use strict';

/*
 * 월 렌트·리스 최저가 (실제로 계약할 수 있는 금액만 넣는다)
 * 형식: '브랜드 모델명': [렌트 월 금액(만원), 리스 월 금액(만원)]
 *   한쪽만 있으면 나머지는 null → 예상 금액으로 표시 (차량가가 없으면 "상담 문의")
 *   모델명은 cars-data.js와 똑같이 적는다
 * MONTHLY_TERMS에는 최저가의 조건(기간, 보증금·선납금, 약정 주행거리, 기준일)을 적는다.
 * 조건이 비어 있으면 금액을 넣어도 표시하지 않고 예상 금액을 보여준다.
 */
const MONTHLY_TERMS = '';

const MONTHLY_PRICES = {
};

/*
 * 실제 최저가가 없는 차량에 보여주는 예상 월 금액의 계산 조건
 * 제휴사 견적이 아니라 신차 가격으로 계산한 값이다. 실제 판매 조건을 받으면 여기를 고친다.
 */
const ESTIMATE = {
  months: 48,
  yearlyRate: 0.055, // 연 이자율
  residual: 0.6, // 계약이 끝날 때 남는 차량 가치 (차량가 대비)
  acquisition: 0.064, // 취득세 등 (차량가 대비)
  careBase: 4, // 렌트에 더하는 보험료·자동차세: 월 4만 원 + 차량가의 0.1%
  careRate: 0.001,
};

// 차량가(만원) → { rent, lease } 예상 월 금액(만원). 선납금과 보증금은 없는 것으로 본다
function estimateMonthly(price) {
  const { months, yearlyRate, residual, acquisition, careBase, careRate } = ESTIMATE;
  const rate = yearlyRate / 12;
  const discount = (1 + rate) ** -months;
  const lease = (price * (1 + acquisition - residual * discount) * rate) / (1 - discount);
  return { rent: Math.round(lease + careBase + price * careRate), lease: Math.round(lease) };
}
