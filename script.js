'use strict';

// 이용 방식별 문구. 리스는 보험료와 세금이 포함된다고 안내하지 않는다
const METHODS = {
  rent: {
    label: '렌트',
    fee: '월 렌트료',
    billTitle: ['따로 챙기던 비용을', '월 렌트료 하나로'],
    billText: '보험료와 자동차세를 월 렌트료에 담습니다.',
    bill: [['자동차 보험료', '포함'], ['자동차세', '포함'], ['정비', '상품별 선택']],
    fixedCost: '보험료와 자동차세가 포함된 월 렌트료로 차량 예산을 세울 수 있습니다.',
    personLead: '차를 살 때 따로 챙기던 비용을 한 번에 묶어 매달 같은 금액으로 이용하세요.',
  },
  lease: {
    label: '리스',
    fee: '월 리스료',
    billTitle: ['한 번에 내던 차값을', '월 리스료로 나눠서'],
    billText: '보험은 직접 가입하는 상품이 많아 상담할 때 함께 확인해 드립니다.',
    bill: [['자동차 보험료', '상품별 확인'], ['자동차세', '상품별 확인'], ['정비', '상품별 선택']],
    fixedCost: '매달 정해진 리스료로 차량 예산을 세울 수 있습니다.',
    personLead: '차값을 한 번에 치르는 대신 월 리스료로 나눠 내며 이용하세요.',
  },
};
const CONDITIONS = { new: '신차', used: '중고차' };

// 명의별 문구. 글은 이용 방식(m)에 따라 달라진다. benefits의 마지막 항목은 차량 사진(cars)과 함께 넓은 칸에 표시된다
const TYPES = {
  corp: {
    label: '법인',
    subject: '저희는',
    lead: () => '한 대든 여러 대든 관리할 일을 줄여 드립니다.',
    title: '법인은 관리 부담부터 줄어듭니다',
    benefits: [
      ['예측하기 쉬운 고정 비용', (m) => m.fixedCost],
      ['업무용 차량 비용 처리', (m) => `업무에 쓰는 차량의 ${m.fee}는 세법상 요건과 한도 안에서 비용으로 처리할 수 있습니다.`],
      ['한 대도, 여러 대도 한 번에 상담', () => '임원 차량부터 영업 차량까지 필요한 대수와 용도에 맞춰 안내합니다.'],
    ],
    cars: ['avante', 'ev4', 'staria-limo'],
  },
  biz: {
    label: '개인사업자',
    subject: '저는',
    lead: (m) => `차값을 한 번에 치르는 대신 ${m.fee}로 나눠 내고, 자금은 사업에 쓰세요.`,
    title: '개인사업자는 자금 여유가 생깁니다',
    benefits: [
      ['초기 자금 부담 완화', (m) => `차량 구매에 들어갈 목돈을 ${m.fee}로 나눠 부담합니다.`],
      ['사업용 차량 비용 처리', (m) => `사업에 쓰는 차량의 ${m.fee}는 세법상 요건과 한도 안에서 비용으로 처리할 수 있습니다.`],
      ['업종에 맞는 차종', () => '영업용 승용차부터 짐을 싣는 승합·화물차까지 상담합니다.'],
    ],
    cars: ['sorento', 'staria', 'porter2'],
  },
  person: {
    label: '개인',
    subject: '저는',
    lead: (m) => m.personLead,
    title: '개인은 챙길 일이 줄어듭니다',
    benefits: [
      ['초기 비용 부담 완화', () => '심사 결과와 원하는 조건에 맞춰 보증금과 선납금을 상담합니다.'],
      ['계약이 끝난 뒤의 선택', () => '상품 조건에 따라 반납, 연장, 인수 중에서 고를 수 있습니다.'],
      ['경차부터 수입차까지', () => '국내외 브랜드의 차량 가격을 보고 고를 수 있습니다.'],
    ],
    cars: ['casper', 'tucson', 'mini'],
  },
};
const COUNTS = ['1대', '2~4대', '5~9대', '10대 이상'];
const MONTHS = ['24개월', '36개월', '48개월', '60개월'];
const UNDECIDED = '추천받을 차';
const PICK_LIMIT = 24;
// 검색하기 전에 보여주는 차량
const PICK_FIRST = ['현대 그랜저', '현대 아반떼', '현대 투싼', '현대 팰리세이드', '기아 쏘렌토', '기아 카니발', '기아 K8', '기아 EV4', '제네시스 G80', '제네시스 GV80', 'BMW 5시리즈', '메르세데스-벤츠 E-Class'];

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const formatPhone = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length < 4) return digits;
  if (digits.length < 8) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, -4)}-${digits.slice(-4)}`;
};
const isMobile = (value) => /^01[016789]-\d{3,4}-\d{4}$/.test(value);

// 견적 조건은 여기 한 곳에만 둔다. 화면의 모든 표시는 render()가 맞춘다
let state = { type: 'corp', car: '현대 그랜저', condition: 'new', method: 'rent', count: COUNTS[0], months: MONTHS[2] };

function update(change) {
  const previous = state;
  const next = { ...state, ...change };
  // 개인은 대수를 묻지 않는다
  state = next.type === 'person' ? { ...next, count: COUNTS[0] } : next;
  render(previous);
}

function element(tag, text, className = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

function renderBenefits({ title, lead, benefits, cars }, method) {
  $('#benefitTitle').textContent = title;
  $('#lead').textContent = lead(method);
  $('#billTitle').innerHTML = method.billTitle.join('<br>');
  $('#billText').textContent = method.billText;
  $('#billList').replaceChildren(...method.bill.map(([name, value]) => {
    const item = element('li', name);
    item.append(element('b', value));
    return item;
  }));
  $('#benefitList').replaceChildren(...benefits.map(([name, text], index) => {
    const tile = element('div', '', 'tile');
    tile.append(element('h3', name), element('p', text(method)));
    if (index < benefits.length - 1) return tile;
    tile.classList.add('fleet');
    const row = element('div', '', 'fleet-cars');
    row.append(...cars.map((key) => Object.assign(new Image(), { src: `images/cuts/small/${key}.webp`, alt: '', loading: 'lazy' })));
    tile.append(row);
    return tile;
  }));
}

function render(previous = {}) {
  const type = TYPES[state.type];
  const car = Catalog.get(state.car);
  const method = METHODS[state.method];
  const condition = CONDITIONS[state.condition];
  const isPerson = state.type === 'person';
  const carName = car ? car.model : UNDECIDED;
  const shown = { type: type.label, car: carName, condition, count: state.count, months: state.months, method: method.label };

  $$('[data-show]').forEach((node) => { node.textContent = shown[node.dataset.show]; });
  $$('[data-pick]').forEach((select) => { select.value = state[select.dataset.pick]; });
  $('#subject').textContent = type.subject;
  $('#countPart').hidden = isPerson;
  // 공개 가격은 신차 기준이라 중고차에는 표시하지 않는다
  $('#priceLabel').textContent = `${condition} 가격`;
  $('#carPrice').textContent = car && state.condition === 'new' ? Catalog.priceText(car) : '상담 후 안내';
  $('#methodLine').textContent = `${method.label} · ${state.months}`;
  const who = isPerson ? type.label : `${type.label} · ${state.count}`;
  $('#whoLine').textContent = who;
  $$('[data-summary]').forEach((node) => { node.textContent = `${who} · ${carName} ${condition} · ${method.label} ${state.months}`; });
  $$('[data-name-label]').forEach((node) => { node.textContent = isPerson ? '이름' : '담당자 이름'; });

  if (previous.type !== state.type || previous.method !== state.method) renderBenefits(type, method);
  if (previous.car !== state.car) $('#stageCar').replaceChildren(Catalog.picture(car, true));
  if (previous.car !== state.car || previous.method !== state.method) Catalog.select(state.car, state.method);
}

// 차량 고르기 창
function renderPicker() {
  const query = $('#pickSearch').value.trim();
  const found = query ? Catalog.search(query) : PICK_FIRST.map(Catalog.get).filter(Boolean);
  const cars = found.slice(0, PICK_LIMIT);
  $('#pickList').replaceChildren(...cars.map((car) => {
    const button = element('button', '');
    button.type = 'button';
    button.setAttribute('aria-pressed', String(car.fullName === state.car));
    const name = element('span', '');
    name.append(element('b', car.model), element('small', `${car.brand} · ${Catalog.priceText(car)}`));
    button.append(Catalog.picture(car), name);
    button.addEventListener('click', () => pickCar(car.fullName));
    const item = element('li', '');
    item.append(button);
    return item;
  }));
  const total = query ? found.length : Catalog.total;
  $('#pickCount').textContent = total > cars.length ? `${total}개 중 ${cars.length}개 표시, 이름으로 찾아보세요` : `${total}개 차량`;
  if (!found.length) $('#pickCount').textContent = '찾는 차량이 없습니다. 추천받기를 누르면 상담할 때 함께 정할 수 있습니다.';
}

function pickCar(fullName) {
  update({ car: fullName });
  $('#carDialog').close();
}

function showError(input, message) {
  const box = input.closest('.field, .agree');
  $('em', box).textContent = message;
  input.setAttribute('aria-invalid', String(Boolean(message)));
  return !message;
}

function submitForm(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const { name, phone, agree } = form.elements;
  const checks = [
    [name, showError(name, name.value.trim() ? '' : '이름을 입력해 주세요.')],
    [phone, showError(phone, isMobile(phone.value) ? '' : '휴대전화 번호를 확인해 주세요.')],
    [agree, showError(agree, agree.checked ? '' : '개인정보 수집·이용에 동의해 주세요.')],
  ];
  const firstError = checks.find(([, ok]) => !ok);
  if (firstError) {
    $('.result', form).textContent = '';
    firstError[0].focus();
    return;
  }
  // TODO: 저장할 곳(구글 시트, Supabase 등)이 정해지면 state와 이름·연락처를 여기서 전송한다
  $('.result', form).textContent = '입력 내용이 확인되었습니다. 지금은 시안이라 저장되거나 전송되지 않습니다.';
}

function buildForms() {
  $$('.form-slot').forEach((slot) => {
    const form = $('#formTemplate').content.cloneNode(true).querySelector('form');
    $('h3', form).textContent = slot.dataset.title;
    form.elements.phone.addEventListener('input', (event) => { event.target.value = formatPhone(event.target.value); });
    $('[data-edit]', form).addEventListener('click', () => $('#applyDialog').close());
    form.addEventListener('submit', submitForm);
    slot.append(form);
  });
}

function buildSentence() {
  const options = {
    type: Object.entries(TYPES).map(([value, { label }]) => [label, value]),
    condition: Object.entries(CONDITIONS).map(([value, label]) => [label, value]),
    method: Object.entries(METHODS).map(([value, { label }]) => [label, value]),
    count: COUNTS.map((value) => [value, value]),
    months: MONTHS.map((value) => [value, value]),
  };
  $$('[data-pick]').forEach((select) => {
    select.append(...options[select.dataset.pick].map(([label, value]) => new Option(label, value)));
    select.addEventListener('change', () => update({ [select.dataset.pick]: select.value }));
  });
}

function buildDialogs() {
  $$('[data-open-apply]').forEach((button) => button.addEventListener('click', () => $('#applyDialog').showModal()));
  $$('dialog').forEach((dialog) => {
    $('[data-close]', dialog).addEventListener('click', () => dialog.close());
    // 창 바깥(어두운 배경)을 누르면 닫는다
    dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  });
  $('#openCars').addEventListener('click', () => {
    $('#pickSearch').value = '';
    renderPicker();
    $('#carDialog').showModal();
  });
  $('#pickSearch').addEventListener('input', renderPicker);
  $('#pickNone').addEventListener('click', () => pickCar(''));
}

// 법인 안내: 용도별 차량 보기와 법인 상담 신청
function buildBusiness() {
  $$('[data-collection]').forEach((button) => button.addEventListener('click', () => Catalog.showCollection(button.dataset.collection)));
  $('#corpApply').addEventListener('click', () => {
    update({ type: 'corp' });
    $('#applyDialog').showModal();
  });
}

// 첫 화면이나 아래쪽 신청서가 보이는 동안에는 조건 막대를 숨긴다
function watchBar() {
  const visible = new Set();
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => (isIntersecting ? visible.add(target) : visible.delete(target)));
    $('#bar').classList.toggle('off', visible.size > 0);
  });
  [$('#quote'), $('.closing')].forEach((section) => observer.observe(section));
}

buildForms();
buildSentence();
buildDialogs();
buildBusiness();
Catalog.init((car) => update({ car }));
render();
watchBar();
