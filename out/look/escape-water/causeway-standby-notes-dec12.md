# causeway_water_builder_two: notes (local copy; goes to agent/causeway-water-two-report once that branch may be made)

Times MT, read from the machine (UTC minus 7).

## Who and what
- I report to /root/lead_deputy only. Task: the Causeway's water, round 3, from pushed head 53ae545b098bbe11c92d769e083c06e1a64b5883 of agent/causeway-water-quality (the first builder's; never push there).
- Repo BrandonChurch93/Swamp-Temple-Expedition; main 8f77a8ff6e78805de4325f560918f555af3e98d4; first builder's report branch agent/causeway-water-quality-report 39d01e36.
- My branches when allowed: agent/causeway-water-two (code), agent/causeway-water-two-report (pictures, papers, these notes). NOT created yet (n4716: no branch until the lead says who carries round 3; the first builder's shell answered again at 5:10 PM and is pushing its round-3 work).
- Clone: /home/user/workspace/Swamp-Temple-Expedition, detached at 53ae545b. dist/ built from it (346 MB).
- Helper's files: /home/user/.perplexity/attachments/32067e5f7c3c413ba66a194f42595b7b/ (brief n4610, the lead's rulings, handover parts 1 to 11; parts 12 to 25, the falls' maker, not yet sent).

## Done (all MEASURED)
- 5:05 PM machine check. 5:11 clone (2 min 1 s), npm ci 4.6 s.
- 5:16 to 5:19 setup proofs on 53ae545b: tsc exit 0 (2.4 s); pond.test.ts 5 of 5 (2.5 s); npm run build exit 0 (6.4 s); still causeway.test preview 1280x720, 128.2 s to draw, sha256 e4c0657e45c0…, at out/work/two/setup/. Against r2/pair/p2.png: 0 of 921,600 pixels differ. So p2 was the build in round 2, p1 main.
- Read whole: kit/00-README, FAULTS, STOPPED-STEPS, 07-QUALITY-BAR, addenda 017 and 019 (no 018 file exists), 04-LOOK water rule (line 29), the brief, rulings, handover 1 to 11, r2 report, counts, cost, draw.ts, pond.json.
- Owed before round 3: kit/sheets/causeway.md whole (only searched so far).

## Round 3, what is asked (lead-51, 3:35 PM)
1. Water over each riser as S04 has it (sheets 0.3 to 0.5 m wide where tread meets the flight's wall, thin ones apart, foam at the foot, standing water on treads, a fall beside the flight each side). Particles do not show at tick 0: made files.
2. Raised water closed at sides (x -9, 9; z 4 to 20) and back (z 4, x 5.5 to 9 each side), or proved unseen from every place the walker stands and from every judged camera, the gate's included. Nothing left hanging undrawn.
3. causeway.test.ts line 47: old and new line word for word and what each proves.
4. Cost: what limit +7 to 12 percent of a preview still stands against (config budgets: rough triangles 200000, drawCalls 100, textureMb 256, STATED; no row for preview, none in seconds).
5. The front wall alone as its own change (a branch of its own from main).
- Hand-in: on my report branch, single stills preview 1280x720, the view's own tick, seed 1936, JPG 92, unmarked, neutral names; key to the helper alone; bytes added under public/ against main; for every other judged view the count of differing pixels and where.
- Bends to name in first line: weirs() handing in rims and falls; falls as pieces of the walls' parts (causeway.test.ts line 78); made files written by a script in the unit's folder; line 47.

## Rules I must not forget
- One draw job at a time. Room read before each draw or build: stop under 700 MB work disk or 2,200 MB memory disk.
- Tests one file at a time; never npm test, npm run gate, npm run budget, page tests, sound tests.
- Still tool needs dist built from git's head: commit, build, then draw; tree clean; --out under out/work/.
- Tests by additions only; no check loosened; no view, camera or tick changed. May touch src/scenes/causeway/** only; shared files on the helper's yes.
- parts/PARTS.json only by npm run parts, a commit of its own.
- No string torrent-water in any ts or json under src except a test.
- One part with the same piece name twice fails the draw: number the pieces.
- Never main, never force, merge never rebase, mv never rm. Commit trailer Co-authored-by: Perplexity <noreply@perplexity.ai>.
- Reports 1,500 characters at most, each claim MEASURED / STATED / UNKNOWN.

## 5:21 to 5:23 PM: STANDBY (n4720; the lead's mail 64, point 2)
- "The first builder carries round 3." "Builder two: standby. Clone, the pushed head, the kit; no draw. It takes round 3 over from the last pushed head, without a further word from me, if the first builder's shell is silent for 10 minutes; from then the first builder pushes only". The helper tells me if the 10 minutes run out.
- Fetched 5:21 PM: agent/causeway-water-quality 47f8e746 (round 3: rims, falls, weir.test.ts, the sheets maker, never drawn); report c700e046 (r3/, pixels of c1e49ecc, threads, not a hand-in); agent/causeway-front-wall 7437d27a.
- Told the helper what round 3 lacks (7 points): no picture of 47f8e746; water reads as wax (my eye, r3 previews); npm run parts owed again after 47f8e746 changed both glb (PARTS.json untouched there: believed red in parts-hash, not run); side and back proof weak (rough stills, the disc in hand fills the frame, forecourt-left undrawn); preview pairs owed for landing, boardwalk.test, boardwalk.look, alligator (landing.test 0 to 74 px); a fair cost (preview draw calls 3,457 to 5,121, triangles 35.5M to 52.6M at c1e49ecc, STATED); no r3/report.md. public/ at 47f8e746 is +1,345,896 bytes over main (MEASURED).
- If I take over: start from the LAST PUSHED head of agent/causeway-water-quality (fetch first), on my two branches. First steps: branches, notes pushed, sheet read whole, tsc + weir.test + parts-hash at that head, npm run parts as its own commit if red, build, ONE preview of causeway.test, look, then decide.

## Next
- Wait for the helper's word on who carries round 3. If mine: make the two branches, push notes, read the sheet whole, send ten words naming the fault taken, start with the falls' maker (parts 12 to 25 when they come).

## A fault of mine to avoid
- Twice I stamped a mail with a time I had not read (5:21 for about 5:13; 5:27 for about 5:22). Run `TZ=America/Denver date` in the SAME step before every stamp, and copy it.
