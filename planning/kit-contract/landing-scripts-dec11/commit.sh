#!/bin/bash
# The lead's one way to commit and push on main (since Dec 3, 2026, 5:15 PM MT).
# Usage: out/work/commit.sh <the number of the compaction now> "<message>"   (files are staged before it)
# It refuses unless the Session log holds the line of that compaction: the reading comes first.
set -euo pipefail
cd /home/user/workspace/swamp_build/Swamp-Temple-Expedition
N="${1:?the number of the compaction now}"; MSG="${2:?the message}"
PAT="$(python3 - "$N" <<'PY'
import sys
n=int(sys.argv[1]); ones=['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth']
teens=['tenth','eleventh','twelfth','thirteenth','fourteenth','fifteenth','sixteenth','seventeenth','eighteenth','nineteenth']
card={2:'twenty',3:'thirty',4:'forty',5:'fifty',6:'sixty',7:'seventy',8:'eighty',9:'ninety'}
def o(n):
    if n<10: return ones[n]
    if n<20: return teens[n-10]
    t,r=divmod(n,10); return card[t][:-1]+'ieth' if r==0 else card[t]+'-'+ones[r]
if n<100: c=[o(n)]
elif n<200:
    r=n-100; c=['hundredth','one hundredth'] if r==0 else ['hundred and '+o(r),'one hundred and '+o(r),'hundred-and-'+o(r)]
else:
    h,r=divmod(n,100); H=['','one','two','three','four','five','six','seven','eight','nine'][h]
    c=[H+'-hundredth',H+' hundredth'] if r==0 else [H+' hundred and '+o(r),H+'-hundred-and-'+o(r),H+' hundred-and-'+o(r)]
c.append(str(n)+'th'); print('|'.join(c))
PY
)"
if ! grep -qE "compaction, the (${PAT})\b" kit/PROGRESS.md; then
  echo "REFUSED: the Session log holds no line of compaction ${N}. The reading comes first:" >&2
  echo "  sed -n '7,111p' kit/addenda/007-the-card-third-version-figures-cue-row.md   (then the reading of rule 2, the picture check, the line)" >&2; exit 1; fi
[ "$(git rev-parse --abbrev-ref HEAD)" = main ] || { echo "REFUSED: not on main" >&2; exit 1; }
if git diff --cached --name-only | grep -q '^references/'; then echo "REFUSED: a staged file lies under references/" >&2; exit 1; fi
BIG="$(git diff --cached --name-only --diff-filter=AM | while read -r f; do s=$(stat -c %s "$f" 2>/dev/null || echo 0); [ "$s" -gt 52428800 ] && echo "$f $s"; done || true)"
[ -z "$BIG" ] || { echo "REFUSED: over repo.maxFileMb: $BIG" >&2; exit 1; }
echo "staged: $(git diff --cached --name-only | tr '\n' ' ')| $(git diff --cached --stat | tail -n 1)"
AN="$(git log -1 --format=%an 4c970e2)"; AE="$(git log -1 --format=%ae 4c970e2)"; export GIT_AUTHOR_NAME="$AN" GIT_AUTHOR_EMAIL="$AE" GIT_COMMITTER_NAME="$AN" GIT_COMMITTER_EMAIL="$AE"
git commit -q -m "$MSG" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>"
git fetch -q origin
if ! git merge-base --is-ancestor origin/main HEAD; then git merge -q --no-edit -m "Merge origin/main into main

Co-authored-by: Perplexity <noreply@perplexity.ai>" origin/main; fi
git push -q origin main 2>&1 | tail -n 2
echo "main: $(git rev-parse --short HEAD); $(git status -sb | head -n 1); origin $(git rev-parse --short origin/main)"
