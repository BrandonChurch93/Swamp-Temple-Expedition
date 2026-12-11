# The spider's mercy: why the slower person does not pass, and what passes on a probe

creatures_builder, Dec 10, 2026, 8:50 PM MT. Nothing of this is committed; nothing is built on it since the deputy's note n3884. Scratch: `out/work/creatures/mercy/` (git-ignored). The probe is walk's slower person (`runSlowPerson`, pace 0.5, every tick slowed) on a copy of the spider's step with watch lines put in for the run only.

## The trees

All on agent/creatures-fight 49bc16cc3 (batch 54) with `creatures.spider.build.mercySetBacks` = 2.

| probe | the mercy's form | result at pace 0.5 |
| --- | --- | --- |
| slow-probe-1 | after 2 set-backs its strike gets nobody; nothing else | MEASURED: set back by its strike at his ticks 49484 (in roots.opening) and 52152 (in roots.rears); never again by its strike; he does not fell it |
| slow-probe-3, -4 | as 1, and it tells no going itself, holds its rear until he steps back, stands off in the opening until he hits | MEASURED: its body stands at z -20.08 (in the take: -19.39), his hits miss; set back at 85425 while it stood off (see below) |
| slow-probe-2 | as 3, and it comes all the way to its own place (z -18.50) | MEASURED: he fells it at his tick 55159 and stands in roots.far at 58013; set-backs by the spider 2 |

## Why the count seemed not to hold in roots.opening

MEASURED (slow-probe-4): the set-back at his tick 85425 found him at -0.85, 0, -7.21, in the log run, the table still in roots.opening and the spider in its stand-off. It is not the spider's strike (the strike is the only place the spider asks for a set-back, and it is shut after the count). He had walked on by the rest of the take's way with the fight unwon. `src/walk/state.ts` answers whatever asks for a set-back (a moving shape that touches, rising water, a system) with the row of the state the table stands in; in roots.opening that is the spider's row (`src/walk/areas/06-roots.ts:45`, walk's). Which shape asked at 85425 is UNKNOWN (not read from the event). After it he does the same stretch again: one such set-back every 33,300 to 33,500 ticks (MEASURED in slow-probe-3: 85425, 118725, 152045, 185507, 218986, 252467, 285975, 319606).

So of the ten set-backs of the first run at 0.5 (`person-0.5.log`), two are the spider's strikes before the count, one is the early cut met by batch 44's rules (mended in batch 54), and the late ones are these.

## Why he does not fell it under the first form

The spider keeps its own pace; his inputs come slowed and at the take's places. He stands still short of his place for longer than a stand-off (150 ticks), so the spider tells the table's going itself and rears where it stands, 2.5 m off him, 0.7 m short of where it stands in the take. His step back and his hits then come where the take's did and miss it (his feet 3.2 to 3.6 m from its body; `hitReachM` is 1.3).

## The form that passes, and what it bends

Once it has given way (two set-backs in the visit) the spider waits for him: it comes to its own place wherever he stands, tells no going itself, holds its rear until he steps back (the light still makes it flinch), strikes past him as he steps back, and stands off until he hits. Four hits fell it as before.

- Bent: `kit/02-SUBJECT.md` line 106, "A log, the spider or the rising water gets the walker." After two set-backs in a visit the spider gets nobody.
- Bent: `kit/07-QUALITY-BAR.md` line 294, "The spider rears before each strike. A viewer should have time to step back." After two set-backs he has all the time: the strike waits on his step back.
- Not kept for that walker: `src/creatures/spider/system.ts`, "never onto him": a spider that has given way comes to its place even where he stands on it.
- Number: `creatures.spider.build.mercySetBacks` = 2, as `units.logrun.build.mercySetBacks`.
- A walker who is never set back carries no count: the usual person is not touched by it (the Count case of the mercy's own file; walk's person case to be run on the head).

UNKNOWN: pace 0.25, and the 'stands' way at either pace, under this form.
