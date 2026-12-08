# usage: sh ../probe.sh <name>   (run inside out/work/wt-m; the machine alone)
rm -rf out/work/test-*
npm run build 2>&1 | grep -q "built in" || echo "BUILD FAILED"
S=$(date +%s)
PAGE_PART=world.autopilot npm test -- --maxWorkers=1 tests/core/page.test.mjs -t "packed with gzip" > ../m-$1.txt 2>&1
echo "$1: exit $? $(( $(date +%s) - S )) s $(TZ=America/Boise date '+%-I:%M:%S %p') head $(git rev-parse --short=8 HEAD)"
sed 's/\x1b\[[0-9;]*m//g' ../m-$1.txt | grep -E "^\s+✓ .* [0-9]+ms$|Tests |×" | awk '{print $NF, substr($0,1,80)}' | cut -c1-100
