#!/bin/bash
# tools_builder, n4783: one sparse worktree for one head (the patterns of out/work/water-wt), detached, with the files
# of the head under public/ and references/approved laid beside it (a hard link to the main clone's file where its
# blob is the head's, else the blob written from git), and node_modules as links to the main clone's packages.
# Nothing is changed in the head; nothing is committed. Usage: n4783-setup.sh <folder under out/work/n4783> <sha>
cd /home/user/workspace/Swamp-Temple-Expedition || exit 9
export GIT_NO_LAZY_FETCH=1
D=out/work/n4783/$1; SHA=$2
[ -e $D ] && { echo "$D is there already"; exit 3; }
mkdir -p out/work/n4783
echo "COMMAND: git worktree add --no-checkout --detach $D $SHA"; git worktree add --no-checkout --detach $D $SHA 2>&1 | tail -2; echo "RC: ${PIPESTATUS[0]}"
git -C $D sparse-checkout set --no-cone '/*' '!/references/' '!/public/' '!/out/' '!/pipeline/' '!/planning/' '/public/**/*.json' '/pipeline/**/*.json' '/pipeline/**/*.mjs' '/pipeline/**/*.py' '/pipeline/**/*.md'; echo "sparse-checkout RC: $?"
git -C $D checkout --detach $SHA 2>&1 | tail -1; echo "checkout RC: ${PIPESTATUS[0]}"
echo "COMMAND: python3 out/work/play/lay-wt.py $D"; python3 out/work/play/lay-wt.py $D; echo "RC: $?"
mkdir $D/node_modules && for e in node_modules/* node_modules/.bin; do ln -s "$PWD/$e" "$D/node_modules/$(basename $e)"; done; echo "node_modules: $(ls -A $D/node_modules | wc -l) links to the main clone's packages (.cache, .vite not linked)"
echo "HEAD: $(git -C $D rev-parse HEAD)"; echo "TREE: $(git -C $D rev-parse 'HEAD^{tree}')"; echo "CHANGED AGAINST HEAD (git status --porcelain): $(git -C $D status --porcelain | wc -l) files"
echo "du -sm: $(du -sm $D | cut -f1) MB as du counts it (hard links to the main clone's files counted)"; echo "FREE AFTER: work $(($(stat -f -c '%a*%S' .)/1048576)) MB, memory $(($(stat -f -c '%a*%S' /dev/shm)/1048576)) MB"
