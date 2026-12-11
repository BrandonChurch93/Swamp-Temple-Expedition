==================================================================
who: engine_builder, in out/work/wt-play, agent/core-readme-lockcheck, HEAD 16818412dd633371241343d9b490fec6c9bf3cff
tree against that head (git status --short, whole; nothing listed = equal): ?? node_modules;?? references;
when: started 7:21:05 PM MT, Dec 10; ended 7:21:08 PM MT, Dec 10
what: n3833 1: the papers case on main 16818412d, before the README line: it must fail by lockcheck
command: npx vitest run tests/core/papers.test.ts
rc 1
--- output, raw ---

 RUN  v4.1.12 /home/user/workspace/Swamp-Temple-Expedition/out/work/wt-play

 ❯ |others| tests/core/papers.test.ts (7 tests | 1 failed) 52ms
     ✓ are there, each with a heading and words under it 3ms
     ✓ name no command that package.json lacks 3ms
     × README.md names every command of package.json, and says which planned ones are not there 8ms
     ✓ README.md names the four modes and the five parameters of the review menu, each with an example 1ms
     ✓ CREDITS.md gives each package in the version package-lock.json holds, and names every package package.json asks for 2ms
     ✓ README.md gives the figures of the config and the lists of the page as those files hold them 3ms
     ✓ QUEST.md gives the figures of the config as config/showcase.json holds them 29ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  |others| tests/core/papers.test.ts > the papers at the root of the repo > README.md names every command of package.json, and says which planned ones are not there
AssertionError: lockcheck: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/core/papers.test.ts:42:111
     40|   it('README.md names every command of package.json, and says which pl…
     41|     const text = read('README.md');
     42|     for (const name of scripts) expect(text.includes(name === 'test' ?…
       |                                                                                                               ^
     43|     const lacking = /Not in `package\.json` today: ([^.]+)\./.exec(tex…
     44|     expect(lacking).not.toBeNull();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 6 passed (7)
   Start at  02:21:07
   Duration  413ms (transform 79ms, setup 0ms, import 98ms, tests 52ms, environment 0ms)

--- end of output ---
