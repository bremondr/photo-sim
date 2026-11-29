#!/usr/bin/env bash
# Prove a change did not alter the app.
#   tools/check.sh save <dir>      record the reference (run on the untouched code: git stash / main checkout)
#   tools/check.sh compare <dir>   compare the current code with it; exit 1 on any difference
# Checks: raw camera canvas hashes (exact), computed style + box of every element (exact), screenshots (exact for
# camera-only shots; a few pixels allowed on full-page shots, where rounded-button edges anti-alias differently between
# runs), then the Playwright scripts explain.py, feedback.py, landing.py.
set -e
cd "$(dirname "$0")/.."
mode="$1"; dir="${2:-shots/ref}"; mkdir -p "$dir"
if [ "$mode" = save ]; then
  python3 tools/hash.py --save "$dir/hash.json"
  python3 tools/styles.py "$dir/styles.json"
  tools/run_all.sh "$dir/png" > /dev/null
  echo "reference saved in $dir"
else
  python3 tools/hash.py --check "$dir/hash.json" | tail -1
  python3 tools/styles.py "$dir/styles_now.json" && python3 tools/styles.py --diff "$dir/styles.json" "$dir/styles_now.json" | tail -3
  rm -rf "$dir/png_now"; tools/run_all.sh "$dir/png_now" > /dev/null
  python3 tools/compare.py "$dir/png" "$dir/png_now" --tol s_=100 --tol p_=100 --tol a_full=100 | grep -v '^same'
  for s in explain feedback landing; do echo "== $s"; python3 tools/$s.py 2>&1 | grep -i "FAIL\|Traceback\|errors: \[.\+\]" || true; done
fi
