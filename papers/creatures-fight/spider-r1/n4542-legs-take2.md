# The spider's legs, take 2 (n4542 point 3, n4567)

Written 9:22 AM MT Dec 12 by creatures_builder. Not scored here: the spider stays 4 by n4542.

## Waits for the lead's ruling (rule 8, both lines named)

- The lead's n2680 point 5: "the limb bends ... as an arch and not as a kink" (`legs.kneeRound01` 1.0 in `pipeline/blender/spider/proportions.json`).
- n4542 point 3: "the knee a corner, not an arch, if the bones allow it without a new pose".

Take 2 follows n4542 for the eight legs only: a new leg-only `legs.form.kneeRound01` 0.4 with `form.bandRadii` 2.0 and `form.bandMost01` 0.2. The feelers keep the old 1.0 / 1.0 / 0.2 and `legs.kneeRound01` itself is untouched. Which line holds is the lead's to say.

## Heads

- Take: `agent/creatures-spider-legs` `28894449f733e16085f955c09c67b18eb70f90d1` = take 1 (f564334f0) + merge of main 1b9ffa497 (6bbeb977e, no conflict) + one commit of 7 files: `parts/PARTS.json`, `pipeline/blender/spider/RECIPE.md`, `public/models/spider/spider.glb` (9,736,728 bytes), `public/models/spider/spider.rough.glb` (4,630,316 bytes), `src/creatures/spider/body.json`, `model.json`, `parts.json`.
- Bake: `agent/creatures-bake-spider-legs` `43e608040e78550049e9b7dc061aec14c296d58c`, trial 73: `pipeline/blender/spider/proportions.json`, `build.py`.
- No number added to or changed in `config/showcase.json`. No test file touched.
- Main moved after the merge: origin's main read e2691123f at 9:20 AM. Its fetch is counted at 50 MB (n4547) against 524 MB free, which would leave 474, so it was not started. The head therefore carries main 1b9ffa497, not main's newest.

## Do the bones allow the corner without a new pose? Yes.

MEASURED by code (`angles.py.txt`, run in the bake's tree): in the built stand the bones turn by 134.6 degrees at every knee (inside corner 45.4) and by 15.1 to 32.2 degrees at the ankle. Thigh 1.250 m, shin 1.271 m, the foot's part 0.279 m. No bone, no pose and no clip was changed; only how the skin rounds the joint.

## What changed, in numbers (all in `numbers-final.json.txt`)

- `legs.form.shin01`: stays between 0.44 and 0.60 of the thigh's radius from 0.13 on (take 1 fell to a point).
- `legs.form.foot01`: 0.44 at its head to 0.24 at its end (take 1 ran to a needle).
- `legs.form.kneeRound01` 0.4, `bandRadii` 2.0, `bandMost01` 0.2: new, legs only.
- `legs.hair.byPart` for shin and foot: lean 62 and 58 degrees, 1.1 radii long, the foot ringed 0.9 around.
- `coat.tipBareM` 0.03 (was 0.12): the coat runs to the tip.
- `legs.form.upper01` (the thigh) unchanged.

## Before and after, by code, first leg (`measures.log.txt`)

| what | take 1 f564334f0 | take 2 28894449f |
|---|---|---|
| shin, skin thick, tenths 1 to 9 | 0.102 to 0.174 m | 0.151 to 0.178 m |
| shin, with its coat, tenths 2 to 9 | 0.106 to 0.167 m | 0.193 to 0.228 m |
| foot, skin thick at its head | 0.106 m | 0.144 m |
| foot, skin thick over its last tenth | 0.035 m | 0.091 m |
| foot, with its coat, outer half | 0.040 to 0.080 m | 0.172 to 0.189 m |
| knee: most turn of the rings' middles at one ring | 41.2 degrees | 100.2 degrees |
| knee: most turn of the outer outline at one ring | 43.3 degrees | 90.9 degrees |
| points in the full body | 147,223 | 147,819 |

The foot's last ring is 0.069 m thick (STATED from my notes of this turn's reading by code; not read again for this paper); the order was no thinner than about 0.06 m. The last tenth as a whole reads 0.091 m (MEASURED above).

Told plainly:

- The thigh's own table is unchanged, but the new joint rule moves its skin near both ends: first tenth 0.195 to 0.223 m, tenth 5 0.219 to 0.243, tenth 6 0.211 to 0.195, tenth 8 0.169 to 0.186. "Keep the thigh" is met in the table, not to the millimetre in the skin.
- The body's lowest point is now -0.46771 m (was -0.46197): the blunt foot's last ring stands about 12 mm under the floor. No test went red on it and no check was loosened.
- The knee is a corner in the outline at one ring; a darker crease shows there in the fight's view. A first trial with a harder corner (round 0) pinched a ring at the knee and was dropped.

## The three pictures, unmarked, same tick 512, same view, preview

- main: `papers/creatures-fight/spider-r1/n4513/fight-tick-512-preview-main-65dcc1e8.png` (MEASURED byte for byte the same as main 1b9ffa497's still drawn again this turn).
- take 2: `papers/creatures-fight/spider-r1/n4542-legs-take2/fight-tick-512-preview-legs2-28894449.png`, drawn from the pushed head with a clean tree.
- the reference: `papers/creatures-fight/spider-r1/n4513/S08-1280x720.png`.

What I see, not a score: shins and feet read thick and end blunt, with hair standing off the outline to the tip; the knees read as corners. Against the reference the legs are still heavier and less jointed: one bend per leg shows where the reference shows two or three.

## What ran on 28894449f (logs beside this paper)

| what | rc | count | seconds |
|---|---|---|---|
| build | 0 | | about 60 |
| tsc | 0 | | |
| `node tools/parts.mjs --check` | 0 | 2 stand-in, 344 built, 0 fallback, 2 ended | |
| spider.test.ts, spider-late.test.ts, spider-mercy-person.test.ts | 0 | 3 files, 36 of 36 | 175 |
| `src/walk/person-coarse.test.ts` alone | 0 | 5 of 5 | 307 |
| the quick list | 0 | 332 files; 3,275 passed, 1 expected fail, 2 skipped | 342 |

- person-coarse: its pinned figures (41,158 ticks; inputs b8a368bc..., calls f60dd14e..., stood 13e9fa01...) stand in the file unchanged and the case that compares them passed. So this commit does not move the performer's whole take. The sums are not printed in the log; they are read from the passing pin.
- The quick list on the rear-place head aa13461db gave 333 files and 3,278 passed. MEASURED: the one file of difference is `tests/creatures/spider-rear-feet.test.ts` (3 cases), which lives on that branch only. No new red.
- `tests/core/page.test.mjs` cannot run on this machine; the change touches what the page loads (the two body files).

## Disk (`disk.log.txt`)

- A step heavier than counted: the quick list writes its scratch under /tmp on the work disk. Counted 4 MB for the lists' logs; while it ran the work disk fell from 526 to 488 MB free (lowest seen, read every 4 s), under the floor of 500, and came back to 524 when it ended.
- The first look for finding was counted at 4 MB and used about 6 while laid.
- Asked: what may move to the memory disk to make room for the fetch of main. Candidates under `out/work/creatures/`: `bend` 128 MB, `r1` 98 MB, `stills8` 86 MB.
