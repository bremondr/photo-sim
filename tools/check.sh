#!/usr/bin/env bash
# Prove a change did not alter the app.
#   tools/check.sh save <dir>      record the reference (run on the untouched code: git stash / main checkout)
#   tools/check.sh compare <dir>   compare the current code with it; exit 1 if anything is wrong
# Checks: the page registers exactly the listeners listed in tools/listeners.expected.json (taken from the single-file app
# before the split; regenerate with tools/listeners.py --out when a listener is added on purpose); every js/ file reachable from js/init.js; real-input behaviour of every control (tools/behaviour.py, no
# reference needed); raw camera canvas hashes (exact); computed style + box of every element (exact); screenshots
# (exact for camera-only shots; a few pixels allowed on full-page shots, where rounded-button edges anti-alias
# differently between runs); then the Playwright scripts explain.py, feedback.py, landing.py.
cd "$(dirname "$0")/.."
mode="$1"; dir="${2:-shots/ref}"; mkdir -p "$dir"
if [ "$mode" = save ]; then
  set -e
  python3 tools/hash.py --save "$dir/hash.json"
  python3 tools/styles.py "$dir/styles.json"
  tools/run_all.sh "$dir/png" > /dev/null
  echo "reference saved in $dir"
  exit 0
fi
fail=0
python3 tools/reach.py || fail=1
python3 tools/listeners.py --out "$dir/listeners_now.json" > /dev/null; python3 tools/listeners.py --diff tools/listeners.expected.json "$dir/listeners_now.json" | tail -4; [ "${PIPESTATUS[0]}" = 0 ] || fail=1
python3 tools/behaviour.py > "$dir/behaviour.txt" 2>&1 || fail=1; grep "FAIL\|checks\|Traceback" "$dir/behaviour.txt" | tail -5
python3 tools/hash.py --check "$dir/hash.json" | tail -1; [ "${PIPESTATUS[0]}" = 0 ] || fail=1
python3 tools/styles.py "$dir/styles_now.json" && { python3 tools/styles.py --diff "$dir/styles.json" "$dir/styles_now.json" | tail -3; [ "${PIPESTATUS[0]}" = 0 ] || fail=1; }
rm -rf "$dir/png_now"; tools/run_all.sh "$dir/png_now" > "$dir/run_all.txt" 2>&1 || { echo "run_all.sh failed:"; grep "FAIL\|Traceback" "$dir/run_all.txt" | head -5; fail=1; }
python3 tools/compare.py "$dir/png" "$dir/png_now" --tol s_=100 --tol p_=100 --tol a_full=100 > "$dir/compare.txt"; [ $? = 0 ] || fail=1
grep -v '^same' "$dir/compare.txt"
for s in explain feedback landing; do
  echo "== $s"; python3 tools/$s.py > "$dir/$s.txt" 2>&1 || fail=1
  grep -i "FAIL\|Traceback\|errors: \[.\+\]" "$dir/$s.txt" && fail=1
done
[ $fail = 0 ] && echo "ALL CHECKS PASSED" || echo "CHECKS FAILED"
exit $fail
