// npm run walk -- --inputs <file>: plays a list of inputs through the world with no drawing and reports the
// state it ended in and how long the take ran, into out/work/walk/ (kit/05-ARCHITECTURE.md, The helper commands).
// Beside the report it writes the take (its preset, seed and inputs, as loadTake of the page takes them, src/capture/interface.ts) and
// the tick at which the walker first enters each area: <list>.take.json.
//   --inputs <file>   the list to play (src/walk/inputs.ts has the format)
//   --test-list       writes the list of the walk's own test world into out/work/walk/ and plays it there
//   --test-world      plays the list on the test world, whatever the other folders hand in
//   --set-backs       makes one list for each cause of danger.causes, from the table and the rooms the folders hand
//                     in (./setbacklists.ts), writes them into out/work/walk/lists/ and plays each: its report holds
//                     the list's name, the sha256 of its inputs, the state and the tick it ended in, where it should
//                     end, and PASS or FAIL
//   --logs            makes one list for every start of the log run's test (./loglists.ts: from the sill, 0.1 s apart,
//                     through two whole swings, along the logged line), writes them into out/work/walk/lists/ and
//                     plays each: its report holds the block `logList`: the list's name, the start's number in the
//                     order of the starts, untouched or hit, the sha256 of its inputs, and PASS or FAIL. It ends 0
//                     when at least five starts that follow each other pass untouched and one more, outside that
//                     row, is hit and ends on the sill (kit/08-BUILD-ORDER.md, Phase 2, step 3)
//   --escape          makes the lists of the escape's test (./escapelists.ts: in each room of the escape a walker who
//                     stops, one who turns back and one who keeps moving at a quarter of his speed; one list for each
//                     doorway between two rooms; at the round door one list for each place 0.1 m apart across the
//                     corridor's width), writes them into out/work/walk/lists/ and plays each: its report holds the
//                     block `escapeList`: the list's name, which walker it is, the room (the index of its cause in
//                     danger.causes; none at the round door), the sha256 of its inputs, and PASS or FAIL. It ends 0
//                     when every list held (kit/08-BUILD-ORDER.md, Phase 4, step 2)
//                     After those it makes one list more, of the door's roll (./doorrolls.ts: the list of the middle
//                     place at the round door, under the name escape-round-door-rolls), writes it and plays it: its
//                     block `escapeList` holds the block `doorRolls`: the ticks in which the round door moved while
//                     his feet were in the log run. It ends 0 only when that list held too: the door moved while
//                     he came down the log run, and never back
//   --person          a person at the desktop beside the performer's whole take (./person.ts): a follower whose inputs
//                     of every tick come out of the desktop's own device (the keys, the mouse, the wheel, the
//                     buttons of src/capture/desktop.ts) is played beside the take. It names every state of the
//                     take he does not come to by his own inputs, and ends 0 when he comes to all of them, is set
//                     back nowhere and ends where the take ends. With --lists he is played beside each set-back
//                     list and each escape list too, and it ends 0 only when he is set back where each list is
//                     and nowhere else and ends where it ends. With --pace <share> (0.5, 0.25) he is a slower
//                     person: the take he follows goes at that share of its pace while his world goes on at its
//                     own; where he is set back he goes on from there; it names each set-back and where he ends.
//                     With --stands as well only the ticks the take's walker stands are slowed: he walks as it walks.
//                     With --page (tests/walk/person-page.mjs) his keys and mouse of every tick are sent as the browser's
//                     own events to a page of the built site (dist/: run `npx vite build` first) in capture
//                     mode, the clock stepped a tick at a time, and the page's state is read by code after
//                     every tick and held against node's. It ends 0 when the page's walker stood where node's
//                     stood at every tick and ended in the take's last state. --ticks <n> ends it early (a
//                     trial; it then ends 1). No picture is taken or opened. The take is read from the list `npm run perform -- --take
//                     <performer.build.wholeTake>` writes; --inputs <file> names another
// The walk is TypeScript, so it is loaded through Vite's own runner; nothing is drawn and no page is opened.
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';
import { readFlags } from '../../tools/lib/config.mjs';
import { makeRecord, writeJson } from '../../tools/lib/record.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const { flags } = readFlags();
const { module } = await runnerImport(resolve(root, 'src/walk/play-node.ts'), { root, configFile: false });
const folder = resolve(root, ...module.REPORT_FOLDER);

if (flags['set-backs']) {
  try {
    let failed = 0;
    for (const of of module.setBackListsOf(root)) {
      const list = relative(root, writeJson(resolve(folder, 'lists', `${of.name}.json`), of.list));
      const run = module.runWalk(root, list, false, of);
      const out = writeJson(resolve(folder, run.name), { record: makeRecord('walk', { inputs: list }), ...run.report, setBackList: run.setBackList });
      writeJson(resolve(folder, run.takeName), { record: makeRecord('walk', { inputs: list }), ...run.take });
      for (const line of run.lines) console.log(line);
      console.log(`walk: list in ${list}; report in ${relative(root, out)}.`);
      if (run.setBackList.verdict !== 'PASS' || run.report.cueTimes.faults.length > 0) failed += 1;
    }
    console.log(failed === 0 ? 'walk: every set-back list ended where it should.' : `walk: ${failed} set-back lists did not end where they should.`);
    process.exit(failed === 0 ? 0 : 1);
  } catch (fault) {
    console.error(`walk: ${fault instanceof Error ? fault.message : fault}`);
    process.exit(1);
  }
}

if (flags.logs) {
  try {
    const held = [];
    for (const of of module.logListsOf(root)) {
      const list = relative(root, writeJson(resolve(folder, 'lists', `${of.name}.json`), of.list));
      const run = module.runLogList(root, list, of);
      const out = writeJson(resolve(folder, run.name), { record: makeRecord('walk', { inputs: list }), ...run.report, logList: run.logList });
      writeJson(resolve(folder, run.takeName), { record: makeRecord('walk', { inputs: list }), ...run.take });
      for (const line of run.lines) console.log(line);
      console.log(`walk: list in ${list}; report in ${relative(root, out)}.`);
      held.push(run.logList);
    }
    const all = module.logRunHeld(held);
    console.log(`walk: the log lists: ${held.length} starts, ${held[0]?.apartSeconds} s apart; untouched (o) or hit (x), in their order: ${held.map((h) => (h.run === 'untouched' ? 'o' : 'x')).join('')}.`);
    console.log(`walk: the log lists: the longest row of starts that follow each other and pass untouched is ${all.inARow.length}, from start ${all.inARow.from}; ${all.hitOutside === null ? 'no start outside it is hit and ends on the sill' : `start ${all.hitOutside}, outside it, is hit and ends on the sill`}; ${all.verdict}${all.why ? ` (${all.why})` : ''}.`);
    process.exit(all.verdict === 'PASS' ? 0 : 1);
  } catch (fault) {
    console.error(`walk: ${fault instanceof Error ? fault.message : fault}`);
    process.exit(1);
  }
}

if (flags.escape) {
  try {
    const held = [];
    for (const of of module.escapeListsOf(root)) {
      const list = relative(root, writeJson(resolve(folder, 'lists', `${of.name}.json`), of.list));
      const run = module.runEscapeList(root, list, of);
      const out = writeJson(resolve(folder, run.name), { record: makeRecord('walk', { inputs: list }), ...run.report, escapeList: run.escapeList });
      writeJson(resolve(folder, run.takeName), { record: makeRecord('walk', { inputs: list }), ...run.take });
      for (const line of run.lines) console.log(line);
      console.log(`walk: list in ${list}; report in ${relative(root, out)}.`);
      held.push(run.escapeList);
    }
    // The door's roll: one list more, beside the lists above and judged by its own rule (./doorrolls.ts).
    const rolls = [];
    for (const of of module.doorRollListsOf(root)) {
      const list = relative(root, writeJson(resolve(folder, 'lists', `${of.name}.json`), of.list));
      const run = module.runDoorRollList(root, list, of);
      const out = writeJson(resolve(folder, run.name), { record: makeRecord('walk', { inputs: list }), ...run.report, escapeList: run.escapeList });
      writeJson(resolve(folder, run.takeName), { record: makeRecord('walk', { inputs: list }), ...run.take });
      for (const line of run.lines) console.log(line);
      console.log(`walk: list in ${list}; report in ${relative(root, out)}.`);
      rolls.push(run.escapeList);
    }
    const all = module.escapeRunHeld(root, held);
    const count = (walker) => held.filter((h) => h.walker === walker);
    console.log(`walk: the escape lists: ${all.rooms} rooms, each with a walker who stops, one who turns back and one who keeps moving; ${all.doorways} doorways; ${all.places} places at the round door, ${all.apartM} m apart; held (o) or not (x), in their order: ${['stops', 'turns back', 'keeps moving', 'doorway', 'round door'].map((w) => `${w} ${count(w).map((h) => (h.verdict === 'PASS' ? 'o' : 'x')).join('')}`).join(', ')}.`);
    console.log(`walk: the escape lists: the round door, measured from the world: the corridor's walls end at z ${all.door.endZ}; the last gap is ${all.door.gapM} m wide, its middle at x ${all.door.gapX}; ${all.verdict}${all.why ? ` (${all.why})` : ''}.`);
    const unrolled = rolls.filter((h) => h.verdict !== 'PASS');
    console.log(`walk: the escape lists: the door's roll, one list more: the round door moved in ${rolls.map((h) => h.doorRolls.rollingTicksInRun).join(', ')} of the ${rolls.map((h) => h.doorRolls.ticksInRun).join(', ')} ticks in which his feet were in the log run; ${unrolled.length === 0 ? 'PASS' : `FAIL (${unrolled.map((h) => `${h.name}: ${h.why}`).join('; ')})`}.`);
    if (unrolled.length > 0) process.exit(1);
    process.exit(all.verdict === 'PASS' ? 0 : 1);
  } catch (fault) {
    console.error(`walk: ${fault instanceof Error ? fault.message : fault}`);
    process.exit(1);
  }
}

if (flags.person) {
  try {
    const list = typeof flags.inputs === 'string' ? flags.inputs : module.wholeListFileOf(root);
    // --keys: he turns and tilts the view by its four keys alone and keeps his pointer on a page of PERSON_PAGE.
    const way = flags.keys === true ? { keys: { pageWidthPx: module.PERSON_PAGE.widthPx, pageHeightPx: module.PERSON_PAGE.heightPx } } : {};
    if (flags.page === true) {
      const person = module.personCallsOf(root, list, way);
      const { drivePage } = await import('../../tests/walk/person-page.mjs');
      const lines = [];
      const say = (line) => { lines.push(line); console.log(line); };
      say('WHO walk_builder');
      say(`COMMAND npm run walk -- --person${flags.keys === true ? ' --keys' : ''} --page${typeof flags.ticks === 'string' ? ` --ticks ${flags.ticks}` : ''}`);
      for (const line of person.lines.filter((l) => l.includes('by keys'))) say(line);
      say(`TAKE ${list}, sha256 ${person.inputsSha256}; preset ${person.preset}, seed ${person.seed}; ${person.ticks.length} ticks`);
      for (const line of person.lines.slice(0, 2)) say(line);
      const found = await drivePage({ root, person, say, upTo: typeof flags.ticks === 'string' ? Number(flags.ticks) : person.ticks.length });
      const whole = found.ticks === person.ticks.length && found.differs === null && found.endedIn === person.run.takeEndedIn && person.run.endedIn === person.run.takeEndedIn;
      if (found.differs) say(`DIFFERS at tick ${found.differs.tick}: the page ${JSON.stringify(found.differs.page)}; node ${JSON.stringify(found.differs.node)}; his keys and mouse of that tick ${JSON.stringify(found.differs.calls)}`);
      say(`walk: person: page: ${found.ticks} of ${person.ticks.length} ticks; the page's walker ${found.differs ? `stood elsewhere than node's at tick ${found.differs.tick}` : 'stood where node\'s stood at every tick read'}; it ended in \`${found.endedIn}\`, the take ends in \`${person.run.takeEndedIn}\`: ${whole ? 'PASS' : 'FAIL'}.`);
      say(`RC ${whole ? 0 : 1}`);
      writeJson(resolve(folder, flags.keys === true ? 'person.keys.page.report.json' : 'person.page.report.json'), { record: makeRecord('walk', { inputs: list }), inputsSha256: person.inputsSha256, verdict: whole ? 'PASS' : 'FAIL', found, lines });
      process.exit(whole ? 0 : 1);
    }
    if (typeof flags.pace === 'string') {
      const slow = module.runSlowPerson(root, list, Number(flags.pace), flags.stands === true ? 'stands' : 'all');
      const out = writeJson(resolve(folder, `person.pace-${flags.pace}${flags.stands === true ? '-stands' : ''}.report.json`), { record: makeRecord('walk', { inputs: list }), inputsSha256: slow.inputsSha256, pace: Number(flags.pace), verdict: slow.verdict, slow: slow.run });
      for (const line of slow.lines) console.log(line);
      console.log(`walk: person: the take's list ${list}, sha256 ${slow.inputsSha256}; report in ${relative(root, out)}.`);
      process.exit(slow.verdict === 'PASS' ? 0 : 1);
    }
    const run = module.runPerson(root, list, way, flags.lists === true);
    const out = writeJson(resolve(folder, flags.keys === true ? 'person.keys.report.json' : 'person.report.json'), { record: makeRecord('walk', { inputs: list }), inputsSha256: run.inputsSha256, verdict: run.verdict, lists: run.lists, person: run.run });
    for (const line of run.lines) console.log(line);
    console.log(`walk: person: the take's list ${list}, sha256 ${run.inputsSha256}; report in ${relative(root, out)}.`);
    process.exit(run.verdict === 'PASS' ? 0 : 1);
  } catch (fault) {
    console.error(`walk: ${fault instanceof Error ? fault.message : fault}`);
    process.exit(1);
  }
}

let file = typeof flags.inputs === 'string' ? flags.inputs : null;
if (flags['test-list']) {
  file = relative(root, writeJson(resolve(folder, 'lists', 'test-world.json'), module.testListOf(root)));
  console.log(`walk: wrote ${file}.`);
}
if (file === null) {
  console.error('walk: no list. Run: npm run walk -- --inputs <file>   or: npm run walk -- --test-list   or: npm run walk -- --set-backs   or: npm run walk -- --logs   or: npm run walk -- --escape   or: npm run walk -- --person');
  process.exit(1);
}
try {
  const run = module.runWalk(root, file, Boolean(flags['test-list'] || flags['test-world']));
  const out = writeJson(resolve(folder, run.name), { record: makeRecord('walk', { inputs: file }), ...run.report });
  for (const line of run.lines) console.log(line);
  const take = writeJson(resolve(folder, run.takeName), { record: makeRecord('walk', { inputs: file }), ...run.take });
  console.log(`walk: report in ${relative(root, out)}; take and areas in ${relative(root, take)}.`);
  // A cue that came against a time the table gives it (./cuetimes.ts) is a take that does not hold.
  if (run.report.cueTimes.faults.length > 0) process.exit(1);
} catch (fault) {
  console.error(`walk: ${fault instanceof Error ? fault.message : fault}`);
  process.exit(1);
}
