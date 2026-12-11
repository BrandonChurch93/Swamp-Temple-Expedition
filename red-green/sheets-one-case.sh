#!/bin/bash
# n4089: the one page case alone, by its part and its title, on the tree named in the first argument's words.
R=../red-green
PAGE_PART=world.look bash $R/runlog-here.sh $R/$1 "$2" npx vitest run tests/core/page.test.mjs -t "a look is given its part in the address" > /dev/null 2>&1
echo done > $R/$1.done
