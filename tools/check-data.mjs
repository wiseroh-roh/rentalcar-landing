// 차량 자료 점검: 이름 오타, 없는 사진, 예산 구간의 빈틈을 찾는다
// 실행: node tools/check-data.mjs
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const FILES = ['cars-data.js', 'photos-data.js', 'monthly-prices.js', 'collections-data.js'];
const source = FILES.map((file) => readFileSync(root + file, 'utf8').replace("'use strict';", '')).join('\n');
const { BRANDS, MODEL_PHOTOS, MONTHLY_PRICES, COLLECTIONS, BUDGETS } = new Function(
  `${source}; return { BRANDS, MODEL_PHOTOS, MONTHLY_PRICES, COLLECTIONS, BUDGETS };`,
)();

const names = BRANDS.flatMap((brand) => brand.models.map(([model]) => `${brand.name} ${model}`));
const known = new Set(names);
const unknown = (list, where) => list.filter((name) => !known.has(name)).map((name) => `${where}: 차량 목록에 없는 이름 "${name}"`);
const photos = [...new Set(Object.values(MODEL_PHOTOS))];
const photoPaths = photos.flatMap((key) => [`images/cars/${key}.jpg`, `images/cuts/${key}.webp`, `images/cuts/small/${key}.webp`]);
const budgets = Object.values(BUDGETS);

const problems = [
  ...names.filter((name, index) => names.indexOf(name) !== index).map((name) => `cars-data.js: 중복된 이름 "${name}"`),
  ...unknown(Object.keys(MODEL_PHOTOS), 'photos-data.js'),
  ...unknown(Object.keys(MONTHLY_PRICES), 'monthly-prices.js'),
  ...Object.entries(COLLECTIONS).flatMap(([key, { cars }]) => unknown(cars, `collections-data.js ${key}`)),
  ...photoPaths.filter((path) => !existsSync(root + path)).map((path) => `없는 사진: ${path}`),
  ...budgets.slice(1).filter(({ min }, index) => min !== budgets[index].max).map(({ label }) => `collections-data.js: 예산 구간이 이어지지 않음 "${label}"`),
];

if (problems.length) {
  process.stderr.write(`${problems.join('\n')}\n`);
  process.exit(1);
}
process.stdout.write(`이상 없음: 브랜드 ${BRANDS.length}개, 차량 ${names.length}개, 사진 ${photos.length}종\n`);
