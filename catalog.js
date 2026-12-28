'use strict';

// 브랜드·차종·이름으로 차량을 찾는 조회 화면 (데이터는 cars-data.js, 사진은 photos-data.js)
const Catalog = (() => {
  const PAGE_SIZE = 12;
  const ALL = 'all';
  // path는 옆모습 차체, wheels는 바퀴 중심 x좌표
  const KINDS = {
    small: { label: '경차·소형', wheels: [40, 112], path: 'M22 58V42q1-6 8-8l14-3 14-15q3-3 8-3h34q6 0 9 5l9 16 8 3q4 2 4 7v14z', glass: 'M53 31l10-11h15v11zM83 20h15l6 11H83z' },
    sedan: { label: '세단·쿠페', wheels: [38, 124], path: 'M8 58V45q0-6 7-8l28-6 20-13q4-3 10-3h27q7 0 12 4l17 13 20 4q5 1 5 7v15z', glass: 'M57 31l13-9h12v9zM87 22h13q4 0 7 3l8 6H87z' },
    suv: { label: 'SUV', wheels: [38, 122], path: 'M10 58V38q0-6 7-8l24-4 15-14q3-3 9-3h52q7 0 10 5l9 17 11 3q5 2 5 7v17z', glass: 'M52 26l11-11h17v11zM85 15h20v11H85zM110 15h8l6 11h-14z' },
    van: { label: '승합', wheels: [36, 122], path: 'M8 58V36q0-5 5-8l12-5 14-14q3-3 9-3h92q8 0 9 7l3 30v15z', glass: 'M33 24l11-12h16v12zM65 12h28v12H65zM98 12h38l2 12H98z' },
    truck: { label: '화물·픽업', wheels: [34, 122], path: 'M8 58V36l9-22q2-5 8-5h23q4 0 4 4v31h4V30h96v28z', glass: 'M18 32l6-15h18v15z' },
  };

  const cars = BRANDS.flatMap((brand) => brand.models.map(([model, kind, price, option = '']) => ({
    brand: brand.name, model, kind, price, option, fullName: `${brand.name} ${model}`,
  })));
  const normalize = (text) => text.toLowerCase().replace(/[\s·.-]/g, '');
  const byId = (id) => document.getElementById(id);

  // collection은 상황별 추천 묶음, method는 월 예산을 렌트와 리스 중 어느 금액으로 볼지 정한다
  let state = { brand: '현대', kind: ALL, budget: ALL, collection: '', query: '', limit: PAGE_SIZE, selected: '', method: 'rent' };
  let onPick = () => {};

  function update(change) {
    state = { ...state, ...change };
    render();
  }

  const get = (fullName) => cars.find((car) => car.fullName === fullName);

  // 월 금액이 없는 차량(가격 문의)은 예산으로 찾을 때 빠진다
  function isInBudget(car) {
    if (state.budget === ALL) return true;
    const monthly = monthlyAmount(car, state.method === 'lease' ? 1 : 0);
    const { min, max } = BUDGETS[state.budget];
    return Boolean(monthly) && monthly.amount >= min && monthly.amount < max;
  }

  function findCars() {
    const query = normalize(state.query);
    const pool = state.collection ? COLLECTIONS[state.collection].cars.map(get).filter(Boolean) : cars;
    return pool.filter((car) => (state.brand === ALL || car.brand === state.brand)
      && (state.kind === ALL || car.kind === state.kind)
      && isInBudget(car)
      && (!query || normalize(car.fullName).includes(query)));
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function kindSvg({ path, glass, wheels }) {
    return `<svg viewBox="0 0 160 74" aria-hidden="true"><path fill="currentColor" d="${path}"/><path fill="#fff" d="${glass}"/>${
      wheels.map((x) => `<circle cx="${x}" cy="58" r="12" fill="#15131f"/><circle cx="${x}" cy="58" r="5" fill="#fff"/>`).join('')}</svg>`;
  }

  // 배경을 지운 사진이 있으면 사진, 없으면 차종 그림 (car가 없으면 SUV 그림)
  function picture(car, isLarge = false) {
    const box = el('span', 'thumb');
    const key = car && MODEL_PHOTOS[car.fullName];
    if (!key) {
      box.innerHTML = kindSvg(KINDS[car ? car.kind : 'suv']);
      return box;
    }
    const image = el('img');
    Object.assign(image, { loading: isLarge ? 'eager' : 'lazy', alt: isLarge ? car.fullName : '', src: `images/cuts/${isLarge ? '' : 'small/'}${key}.webp` });
    box.append(image);
    return box;
  }

  const priceText = (car) => (car.price === null
    ? '가격 문의'
    : `${car.price.toLocaleString('ko-KR')}만 원${car.option.includes('fixed') ? '' : '부터'}`);

  // 조건(MONTHLY_TERMS)을 적지 않은 최저가는 보여주지 않는다
  // 최저가가 없으면 차량가로 계산한 예상 금액을 '예상'이라고 밝혀 보여준다
  function monthlyAmount(car, index) {
    const actual = MONTHLY_TERMS ? MONTHLY_PRICES[car.fullName]?.[index] : null;
    if (actual) return { amount: actual, isActual: true };
    if (car.price === null) return null;
    const { rent, lease } = estimateMonthly(car.price);
    return { amount: [rent, lease][index], isActual: false };
  }

  function monthlyRow(car, name, index) {
    const monthly = monthlyAmount(car, index);
    if (!monthly) return [name, '상담 문의'];
    const amount = `${monthly.amount.toLocaleString('ko-KR')}만 원`;
    return monthly.isActual ? [`${name} 최저`, `월 ${amount}`] : [`${name} 예상`, `월 약 ${amount}`];
  }

  // 차량 가격, 렌트 최저가, 리스 최저가를 한 묶음으로 보여준다
  function priceList(car) {
    const box = el('span', 'prices');
    const rows = [['차량가', priceText(car)], monthlyRow(car, '렌트', 0), monthlyRow(car, '리스', 1)];
    box.append(...rows.map(([label, value]) => {
      const row = el('span', value.endsWith('문의') ? 'ask' : '');
      row.append(el('span', '', label), ' ', el('strong', '', value));
      return row;
    }), el('small', 'may-change', '금액은 바뀔 수 있어요'));
    return box;
  }

  function carRow(car) {
    const button = el('button');
    button.type = 'button';
    const isSelected = car.fullName === state.selected;
    button.setAttribute('aria-pressed', String(isSelected));
    const name = el('span');
    name.append(el('b', '', car.model), el('small', '', [car.brand, KINDS[car.kind].label, car.option.includes('ev') && '전기'].filter(Boolean).join(' · ')));
    button.append(picture(car), name, priceList(car), el('span', 'pick', isSelected ? '담음' : '담기'));
    button.addEventListener('click', () => onPick(car.fullName));
    const item = el('li');
    item.append(button);
    return item;
  }

  function renderSource() {
    const percent = (value) => `${+(value * 100).toFixed(1)}%`;
    byId('monthlyTerms').textContent = [
      MONTHLY_TERMS && `'최저' 금액 기준: ${MONTHLY_TERMS}.`,
      `'예상' 금액은 확정 견적이나 최저가가 아니라 신차 가격으로 계산한 참고 금액입니다 (${ESTIMATE.months}개월, 선납금·보증금 없음, 연 이자율 ${percent(ESTIMATE.yearlyRate)}, 만기 잔존가치 ${percent(ESTIMATE.residual)} 가정). 렌트에는 보험료와 자동차세를 어림해 더했고, 리스에는 넣지 않았습니다.`,
      '실제 금액은 차량 옵션, 계약 기간, 주행거리, 심사 결과에 따라 달라집니다.',
    ].filter(Boolean).join(' ');
    const brand = BRANDS.find(({ name }) => name === state.brand);
    const box = byId('carSource');
    if (!brand) {
      box.textContent = `가격 출처: 각 제조사 한국 공식 사이트, ${CARS_CHECKED_ON} 확인`;
      return;
    }
    const link = el('a', '', `${brand.name} 공식 사이트`);
    Object.assign(link, { href: brand.url, target: '_blank', rel: 'noopener' });
    box.replaceChildren('가격 출처: ', link, `, ${CARS_CHECKED_ON} 확인`);
  }

  // 고른 추천 묶음과 예산을 차량 수 앞에 적는다
  const activeFilters = () => [
    state.collection && COLLECTIONS[state.collection].label,
    state.budget !== ALL && `${state.method === 'lease' ? '리스' : '렌트'} 월 ${BUDGETS[state.budget].label}`,
  ].filter(Boolean);

  function render() {
    const found = findCars();
    byId('carList').replaceChildren(...found.slice(0, state.limit).map(carRow));
    byId('carCount').textContent = [...activeFilters(), found.length
      ? `${found.length}개 차량`
      : '조건에 맞는 차량이 없습니다. 조건을 바꿔 보세요.'].join(' · ');
    byId('carReset').hidden = !activeFilters().length;
    byId('carMore').hidden = found.length <= state.limit;
    Object.entries({ brandList: state.brand, kindList: state.kind, budgetList: state.budget, collectionList: state.collection }).forEach(([id, value]) => {
      byId(id).querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === value)));
    });
    renderSource();
  }

  function optionButton(value, label, pick) {
    const button = el('button', '', label);
    button.type = 'button';
    button.dataset.value = value;
    button.addEventListener('click', () => pick(value));
    return button;
  }

  function buildFilters() {
    const pickBrand = (brand) => {
      byId('carSearch').value = '';
      update({ brand, kind: ALL, collection: '', query: '', limit: PAGE_SIZE });
    };
    const rows = [['전체', [[ALL, '전체 브랜드']]], ['국산', 'kr'], ['수입', 'import']].map(([title, source]) => {
      const options = Array.isArray(source) ? source : BRANDS.filter(({ origin }) => origin === source).map(({ name }) => [name, name]);
      const row = el('div', 'brand-row');
      const chips = el('div', 'chips');
      chips.append(...options.map(([value, label]) => optionButton(value, label, pickBrand)));
      row.append(el('b', '', title), chips);
      return row;
    });
    byId('brandList').append(...rows);

    const pickKind = (kind) => update({ kind, collection: '', limit: PAGE_SIZE });
    byId('kindList').append(optionButton(ALL, '모든 차종', pickKind), ...Object.entries(KINDS).map(([value, kind]) => {
      const button = optionButton(value, '', pickKind);
      button.innerHTML = `${kindSvg(kind)}${kind.label}`;
      return button;
    }));
  }

  // 예산을 고르면 모든 브랜드에서 찾는다. 이미 브랜드를 고른 뒤라면 예산 구간만 바꾼다
  function buildBudgets() {
    const pickBudget = (budget) => update({ budget, brand: state.budget === ALL ? ALL : state.brand, limit: PAGE_SIZE });
    byId('budgetList').append(optionButton(ALL, '전체', pickBudget),
      ...Object.entries(BUDGETS).map(([value, { label }]) => optionButton(value, label, pickBudget)));
  }

  // 추천 묶음을 고르면 다른 조건을 비우고 목록으로 내려간다. 고른 묶음을 다시 누르면 풀린다
  function showCollection(key) {
    const collection = state.collection === key ? '' : key;
    byId('carSearch').value = '';
    update({ collection, brand: ALL, kind: ALL, budget: ALL, query: '', limit: PAGE_SIZE });
    if (collection) byId('carResult').scrollIntoView();
  }

  function buildCollections() {
    byId('collectionList').append(...Object.entries(COLLECTIONS).map(([key, { label, text, cars: names }]) => {
      const button = optionButton(key, '', showCollection);
      const name = el('span');
      name.append(el('b', '', label), el('small', '', text));
      button.append(name, picture(get(names[0])));
      return button;
    }));
  }

  function init(pickHandler) {
    onPick = pickHandler;
    buildCollections();
    buildBudgets();
    buildFilters();
    // 이름으로 찾을 때는 모든 브랜드에서 찾는다
    byId('carSearch').addEventListener('input', (event) => update({ query: event.target.value, brand: ALL, kind: ALL, budget: ALL, collection: '', limit: PAGE_SIZE }));
    byId('carReset').addEventListener('click', () => update({ budget: ALL, collection: '', limit: PAGE_SIZE }));
    byId('carMore').addEventListener('click', () => update({ limit: state.limit + PAGE_SIZE }));
    render();
  }

  // 이름이나 브랜드로 전체 차량을 찾는다
  const search = (text) => cars.filter((car) => normalize(car.fullName).includes(normalize(text)));

  return { init, search, get, picture, priceText, showCollection, total: cars.length, select: (selected, method) => update({ selected, method }) };
})();
