#!/usr/bin/env bash
# Runs every tool against the fixtures and checks its verdict. Needs Node 22+, Python 3.8+ and Chrome/Chromium.
# Usage: tests/run.sh      (exit code 1 if any expectation fails)
set -u
cd "$(dirname "$0")/.."
S=scripts F=tests/fixtures PORT=$((20000 + RANDOM % 20000)) URL="http://127.0.0.1:$PORT"
python3 tests/server.py "$PORT" & SERVER=$!
trap 'kill $SERVER 2>/dev/null' EXIT
for _ in $(seq 50); do curl -s -o /dev/null "$URL/good.html" && break; sleep 0.1; done
TMP="${TMPDIR:-/tmp}"; before=$(ls -d "$TMP"/oss-site-check-* 2>/dev/null | wc -l)
pass=0 fail=0 out=""

# expect <exit code> <text the output must contain, or ""> <command...>
expect() {
  local code=$1 needle=$2; shift 2
  out=$("$@" 2>&1); local got=$?
  if [ "$got" = "$code" ] && { [ -z "$needle" ] || grep -qF -- "$needle" <<<"$out"; }; then pass=$((pass + 1)); echo "ok    $*"
  else fail=$((fail + 1)); echo "FAIL  $*   (exit $got, wanted $code${needle:+, output containing \"$needle\"})"; echo "$out" | head -8 | sed 's/^/      /'; fi
}

echo "--- check-seo.py"
expect 0 "0 problem(s)"            python3 -I $S/check-seo.py $F/good.html $F/second.html
expect 1 "title 5 chars"           python3 -I $S/check-seo.py $F/bad.html
expect 1 "JSON-LD does not parse"  python3 -I $S/check-seo.py $F/bad.html
expect 1 "heading skips h1>h3"     python3 -I $S/check-seo.py $F/bad.html
expect 1 "redirects to"            python3 -I $S/check-seo.py --sitemap "$URL/sitemap.xml"
expect 1 "HTTP 404"                python3 -I $S/check-seo.py --sitemap "$URL/sitemap.xml"
expect 1 "returned 404"            python3 -I $S/check-seo.py --sitemap "$URL/no-sitemap.xml"
expect 2 ""                        python3 -I $S/check-seo.py tests/does-not-exist

echo "--- check-links.py"
expect 0 "0 broken"                python3 -I $S/check-links.py "$URL/good.html" --no-external
expect 1 "BROKEN 404 $URL/nope.html"  python3 -I $S/check-links.py "$URL/bad.html" --no-external
expect 1 "MOVED  $URL/old"         python3 -I $S/check-links.py "$URL/bad.html" --no-external
expect 0 "pages crawled:"          python3 -I $S/check-links.py "$URL/old" --no-external --list
start=$(date +%s); python3 -I $S/check-links.py "$URL/bad.html" --no-external >/dev/null 2>&1; took=$(( $(date +%s) - start ))
if [ "$took" -lt 10 ]; then pass=$((pass + 1)); echo "ok    links to a 300 MB file are probed, not downloaded (${took}s)"; else fail=$((fail + 1)); echo "FAIL  probing big.zip took ${took}s"; fi

echo "--- check-topics.py"
expect 1 "-- NOT COVERED --"       python3 -I $S/check-topics.py $F/topics.json $F/good.html

echo "--- check-screens.mjs"
expect 0 "all 1 page(s) ok"        node $S/check-screens.mjs $F/good.html
expect 1 "SIDEWAYS SCROLL"         node $S/check-screens.mjs $F/screens-bad.html
expect 1 "tap targets under 24px"  node $S/check-screens.mjs $F/screens-bad.html
expect 1 "TypeError"               node $S/check-screens.mjs $F/screens-bad.html
expect 1 "no <meta name=\"viewport\"> tag"  node $S/check-screens.mjs $F/no-viewport.html
expect 1 "could not load"          node $S/check-screens.mjs http://127.0.0.1:1/
expect 1 "HTTP 404"                node $S/check-screens.mjs "$URL/missing-page.html"
expect 2 "add http://"             node $S/check-screens.mjs "127.0.0.1:$PORT/good.html"
expect 2 "unknown option"          node $S/check-screens.mjs --skp x $F/good.html

echo "--- compare-pages.mjs"
expect 0 "all checks passed"       node $S/compare-pages.mjs $F/good.html "$URL/good.html"
expect 0 "all checks passed"       node $S/compare-pages.mjs $F/good.html "$URL/second.html"   # same structure, other words
expect 1 "sections at 1440px differ"  node $S/compare-pages.mjs $F/good.html "$URL/different.html"
expect 1 "no sections found"       node $S/compare-pages.mjs $F/good.html "$URL/good.html" --sections ".nothing"
expect 1 "invalid --sections"      node $S/compare-pages.mjs $F/good.html "$URL/good.html" --sections "main >>"

echo "--- check-speed.mjs"
expect 0 ""                        node $S/check-speed.mjs "$URL/good.html"
expect 1 "FAIL over 1 KB"          node $S/check-speed.mjs "$URL/good.html" --budget-kb 1
expect 1 "could not load"          node $S/check-speed.mjs http://127.0.0.1:1/

echo "--- clean-up"
after=$(ls -d "$TMP"/oss-site-check-* 2>/dev/null | wc -l)
if [ "$after" -le "$before" ]; then pass=$((pass + 1)); echo "ok    no Chrome profile folders left behind"; else fail=$((fail + 1)); echo "FAIL  $((after - before)) Chrome profile folder(s) left in $TMP"; fi
for _ in $(seq 30); do pgrep -f "oss-site-check-" >/dev/null || break; sleep 0.1; done   # give the OS a moment to reap
if ! pgrep -f "oss-site-check-" >/dev/null; then pass=$((pass + 1)); echo "ok    no Chrome processes left running"; else fail=$((fail + 1)); echo "FAIL  Chrome processes still running"; fi
find scripts -name __pycache__ -exec rm -rf {} + 2>/dev/null

echo; echo "$pass passed, $fail failed"
exit $((fail > 0))
