#!/bin/sh
# push한 HEAD의 배포를 기다린 뒤, 실제 사이트의 사이트맵에 있는 주소를 확인한다.
set -eu
SITE=https://whale5500d.github.io
sha=$(git rev-parse HEAD)
for i in $(seq 30); do
  id=$(gh run list --workflow=deploy.yml --commit "$sha" --json databaseId -q '.[0].databaseId')
  [ -n "$id" ] && break
  sleep 2
done
[ -n "${id:-}" ] || { echo "배포 실행을 찾지 못했습니다: $sha" >&2; exit 1; }
gh run watch "$id" --exit-status >/dev/null
echo "배포 성공: $(git rev-parse --short HEAD)"

fail=0
check() {
  code=$(curl -sL -o /dev/null -w '%{http_code}' "$1")
  echo "$code $1"
  [ "$code" = "$2" ] || fail=1
}
urls=$(curl -fsS "$SITE/sitemap.xml" | grep -o '<loc>[^<]*' | sed 's/<loc>//')
[ -n "$urls" ] || { echo "사이트맵이 비어 있습니다" >&2; exit 1; }
for url in $urls; do check "$url" 200; done
check "$SITE/no-such-page" 404
exit $fail
