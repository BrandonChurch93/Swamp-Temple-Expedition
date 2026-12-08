# usage: sh ../probe4.sh <name> <commit>   (inside out/work/wt-m; the machine alone): the gzip case alone, four times
git checkout -q --detach $2; rm -rf out/work/test-*
npm run build 2>&1 | grep -q "built in" || echo "BUILD FAILED"
for i in 1 2 3 4; do
  PAGE_PART=world.autopilot npm test -- --maxWorkers=1 tests/core/page.test.mjs -t "packed with gzip" > ../m-$1-$i.txt 2>&1
  echo "$1 $i: exit $? $(sed 's/\x1b\[[0-9;]*m//g' ../m-$1-$i.txt | grep -E '^\s+✓ autopilot plays' | awk '{print $NF}') $(TZ=America/Boise date '+%T') load $(cut -d' ' -f1 /proc/loadavg)"
done
