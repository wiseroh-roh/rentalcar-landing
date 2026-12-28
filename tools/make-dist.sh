#!/bin/sh
# 호스팅에 올릴 파일만 dist/에 모은다. 입력표, 시안, 문서는 넣지 않는다
# 실행: sh tools/make-dist.sh
set -eu
cd "$(dirname "$0")/.."
rm -rf dist
mkdir dist
cp index.html photo-credits.html styles.css \
  cars-data.js photos-data.js monthly-prices.js collections-data.js catalog.js script.js dist/
cp -R images dist/images
find dist -name .DS_Store -delete
echo "dist: 파일 $(find dist -type f | wc -l | tr -d ' ')개, $(du -sh dist | cut -f1)"
