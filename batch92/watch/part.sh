# usage: sh ../part.sh <name> <commit>   (inside out/work/wt-m; the machine alone): the part world.autopilot, its four cases
git checkout -q --detach $2; rm -rf out/work/test-*
npm run build 2>&1 | grep -q "built in" || echo "BUILD FAILED"
S=$(date +%s)
PAGE_PART=world.autopilot npm test -- --maxWorkers=1 tests/core/page.test.mjs > ../p-$1.txt 2>&1
echo "$1 ($(git rev-parse --short=8 HEAD)): exit $? $(( $(date +%s) - S )) s $(TZ=America/Boise date '+%T'): $(sed 's/\x1b\[[0-9;]*m//g' ../p-$1.txt | grep -E '^\s+✓ autopilot' | awk '{printf "%s ", $NF}')"
