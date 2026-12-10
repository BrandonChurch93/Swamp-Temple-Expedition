# n3671: tests/hands/reading.test.mjs alone, one worker, in the scratch tree out/work/wt-far2 detached on lead/batch19 dc420ff78. RUN ONCE; no retry on a red. The watch stops the run under 600 MB free (the floor of n3667 and n3490).
S=/home/user/workspace/ste; O=$S/out/work/reading19; WANT=dc420ff785c04c6ee6c9326888bf5b4aaf877e67; cd $S/out/work/wt-far2 || exit 9
free() { df -m --output=avail /home/user/workspace | tail -1 | tr -d ' '; }
[ "$(git rev-parse HEAD)" = "$WANT" ] || { echo "head is not $WANT: not started" > $O/reading.end; exit 7; }
[ "$(git status --porcelain --untracked-files=no | wc -l)" = 0 ] || { echo "tracked files changed: not started" > $O/reading.end; exit 5; }
pgrep -fa 'blender -[b]|still[.]mjs|vites[t]|vite buil[d]' && { echo "something runs: not started" > $O/reading.end; exit 8; }
F0=$(free); [ "$F0" -lt 600 ] && { echo "under 600 MB free ($F0): not started" > $O/reading.end; exit 6; }
CMD="npx vitest run tests/hands/reading.test.mjs --maxWorkers=1"
{ echo "head: $(git rev-parse HEAD) (detached; origin/lead/batch19 is $(git rev-parse origin/lead/batch19))"; echo "branch: '$(git branch --show-current)'"; echo "status --short ($(git status --short | wc -l) line(s)):"; git status --short; echo "tracked files changed: $(git status --porcelain --untracked-files=no | wc -l)"; echo "node_modules: $(readlink node_modules) (a link to the main tree's; package-lock.json of this head $(git rev-parse --short HEAD:package-lock.json), of the main tree's head $(git -C $S rev-parse --short HEAD:package-lock.json))"; echo "command (cwd $(pwd)): $CMD < /dev/null > reading.raw.log 2>&1"; echo "the build: made by the test itself in beforeAll (tests/hands/reading.test.mjs line 89: vite build --outDir out/work/test-hands-reading/dist --emptyOutDir), on this tree"; echo "df in this command: $(df -m /home/user/workspace | tail -1)"; echo "running beside it (pgrep 'blender -b|still.mjs|vitest|vite build'): nothing"; echo "start: $(date) | $(TZ=America/Boise date '+%-I:%M:%S %p MT') | $(date +%s)"; echo "free before: $F0 MB (df -m)"; } > $O/reading.head
$CMD < /dev/null > $O/reading.raw.log 2>&1 &
P=$!; LEAST=$F0
while kill -0 $P 2>/dev/null; do F=$(free); [ "$F" -lt "$LEAST" ] && LEAST=$F; echo "$(date +%s) $F $(free -m | awk '/Mem:/{print $7}')" >> $O/reading.watch; if [ "$F" -lt 600 ]; then echo "UNDER 600 MB: stopped by the watch" >> $O/reading.watch; pkill -P $P; kill $P; fi; sleep 5; done
wait $P; RC=$?
{ echo "end: $(date) | $(TZ=America/Boise date '+%-I:%M:%S %p MT') | $(date +%s)"; echo "rc: $RC"; echo "least free while it ran: $LEAST MB (df -m, read every 5 s)"; echo "free after: $(free) MB"; echo "head after: $(git rev-parse HEAD); tracked files changed after: $(git status --porcelain --untracked-files=no | wc -l)"; } > $O/reading.end
