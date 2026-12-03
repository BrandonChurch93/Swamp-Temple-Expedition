// The one path that buys. Every paid call of the build goes through `buy`, whatever the model.
//
// The one rule for every paid call (kit/12-SOUND.md, 5. Spending): the planned credits are written
// in the ledger before the call; the call is made only if the running total plus that cost is at
// or under the limit; what was charged is written after it. The charge is counted on the answer
// of the call itself, never on a read of the account (the manager's call of Dec 2, 2026,
// 11:06 PM MT, point 3: the account's figure trails a charge).
//
// Everything that reaches outside is a port, so the tests run this file with no network.
import { FACTS, limitFor, soundTestApproved, bracketTextFaults, cueOf, notBought, notBoughtWords, testListFault } from './plan.mjs';

// Where a row's charged figure came from (addendum 005, rule 29). No figure of the account is read, so none comes from there.
export const CHARGED_FROM = Object.freeze({
  header: 'charged figure from: header',
  plan: 'charged figure from: plan',
  refusal: 'charged figure from: the refusal itself, which reported no cost',
});
import { OUTCOME, STOP_MARK, isOpen, runningTotal } from './ledger.mjs';
import { promptFaults } from './prompts.mjs';

const blank = (t) => typeof t !== 'string' || t.trim() === '';

// What is wrong with the text of a call, by its kind. None when it may be sent.
export function textFaults(call, config, cues) {
  if (blank(call.text)) return ['the text is empty'];
  // Addendum 005, rule 26: a text that holds the word undefined or null is a fault of the build's own script.
  if (/\b(undefined|null)\b/i.test(call.text)) return ['the text holds "undefined" or "null"'];
  if (call.api === 'speech') return bracketTextFaults(call.text, cueOf(cues, call.id), config);
  return promptFaults(call.text, config);
}

// What the words of a refusal are about: the format asked for, the model, or something else.
export function refusalKind(words) {
  const w = String(words || '').toLowerCase();
  if (w.includes('output_format') || w.includes('output format') || w.includes('format')) return 'format';
  if (w.includes('model')) return 'model';
  return 'other';
}

// The refusals that need no call and no read. Returns the reason, or null when buying may start.
export function refusalBeforeAnyCall({ calls, config, cues, row, openerHold }) {
  // A row the list marks as not bought is bought on no path and in no row of elevenlabs.order.
  const off = calls.map((c) => cues.cues.find((q) => q.id === c.id)).find((q) => q && notBought(q));
  if (off) return `${notBoughtWords(off)}: no call is made`;
  const held = calls.find((c) => FACTS.heldCues[c.id]);
  if (held) return FACTS.heldCues[held.id];
  // The test list is released as row 1 has it and no wider (FACTS.testListRelease).
  const listFault = testListFault(calls, config, cues, row);
  if (listFault) return listFault;
  const lim = limitFor(config, row);
  if (lim.refusal) return lim.refusal;
  if (row >= 2 && row <= 5 && !soundTestApproved(config)) {
    return `row ${row} is not bought: elevenlabs.soundTest.approvedWords holds no words of Brandon's`;
  }
  if (openerHold !== 'none') return `the "Opener hold" line of kit/PROGRESS.md reads "${openerHold}", not "none": no paid call is made`;
  for (const call of calls) {
    const faults = textFaults(call, config, cues);
    if (faults.length) return `${call.take}: ${faults.join('; ')}: no call is made with this text`;
  }
  return null;
}

// What a kept row says of the machine checks, and how it is read back.
export const checksWords = (failed) => (failed.length ? `checks failed: ${failed.join(', ')}` : 'checks: all passed');
export function failedOf(note) {
  const text = String(note);
  if (text.includes('checks: all passed')) return [];
  const m = /checks failed: ([^;]*)/.exec(text);
  return m ? m[1].split(', ').filter(Boolean) : null;
}

// Buys the calls of one plan, in order. Returns { made, kept, stopped, lines }:
// `made` counts the calls that went out, `stopped` is the reason buying ended early (or null),
// `lines` are the one-line reports for the lead to pass on.
export async function buy({ calls, config, cues, ports, row = 1 }) {
  const el = config.elevenlabs;
  const out = { made: 0, kept: [], stopped: null, lines: [] };
  const stop = (why) => { out.stopped = why; return out; };

  const refusal = refusalBeforeAnyCall({ calls, config, cues, row, openerHold: ports.openerHold() });
  if (refusal) return stop(refusal);
  const { limit } = limitFor(config, row);

  // Addendum 005, rule 26: the code that buys is the code on the build's own branch. Asked before
  // the account is read and before any call; a tool that cannot ask buys nothing.
  const code = ports.codeOnMain();
  if (!code || code.ok !== true) return stop(`${(code && code.why) || 'whether the sound code is the code on the build\'s own branch cannot be told'}: no paid call is made`);

  const pushed = ports.privatePushed();
  if (!pushed.ok) return stop(`the newest push to the private sound repo has not gone through (${pushed.why}): no paid call is made (addendum 001, Part B)`);

  const account = await ports.account();
  if (!account.active) return stop(`the account does not answer as an active plan (${account.why || 'no reason given'}): no call is made`);

  // A row with planned credits and no charge is a call that was cut off. It is closed before
  // anything else is bought; its charge cannot be told, so the planned credits are booked.
  let rows = ports.ledger.read();
  if (rows.some(isOpen)) {
    rows = rows.map((r) => (isOpen(r)
      ? { ...r, charged_credits: r.planned_credits, outcome: OUTCOME.cutOff, note: `${r.note}; ${CHARGED_FROM.plan}: the call was cut off and its charge cannot be told, so the planned credits are booked (closed ${ports.now()})` }
      : r));
    ports.ledger.write(rows);
  }
  const stopRow = rows.find((r) => String(r.note).includes(STOP_MARK));
  if (stopRow) return stop(`the ledger holds a stop on ${stopRow.cue_file}: ${stopRow.note}`);

  if (calls.some((c) => c.api === 'speech') && !account.freeModels.includes(el.bracketTest.model)) {
    out.lines.push(`FOR THE MANAGER: the bracket test is skipped before any call: ${el.bracketTest.model} is not on the list of models the account gives at no cost.`);
    return stop('the bracket test is skipped: its model is not on the account\'s free list of models');
  }
  if (rows.some((r) => r.model === el.bracketTest.model && r.outcome === OUTCOME.refused) && calls.some((c) => c.api === 'speech')) {
    return stop('the bracket test was refused by the service and is skipped: none of it is asked for again');
  }

  const formats = [...el.soundFormats];
  const lastKept = [...rows].reverse().find((r) => r.outcome === OUTCOME.kept && /format=(\S+)/.test(r.note));
  let formatAt = lastKept ? Math.max(0, formats.indexOf(/format=(\S+)/.exec(lastKept.note)[1].replace(/[;,]$/, ''))) : 0;
  const skippedModels = new Set();

  for (const call of calls) {
    if (skippedModels.has(call.model)) continue;
    rows = ports.ledger.read();
    if (rows.some((r) => r.cue_file === call.take && r.outcome === OUTCOME.kept)) {
      ports.say(`${call.take}: kept already (the ledger has its row); it is not bought twice`);
      continue;
    }
    let retries = el.callRetries;
    for (;;) {
      const before = ports.privatePushed();
      if (!before.ok) return stop(`the newest push to the private sound repo has not gone through (${before.why}): no paid call is made (addendum 001, Part B)`);
      rows = ports.ledger.read();
      const total = runningTotal(rows);
      if (total + call.planned > limit) {
        return stop(`${call.take} is not bought: the running total ${total} plus its ${call.planned} planned credits would pass the limit of ${limit}`);
      }
      const format = formats[formatAt];
      const open = {
        time_mt: ports.now(), cue_file: call.take, model: call.model, seconds: call.seconds ?? '', loop: call.loop ? 'on' : 'off',
        planned_credits: String(call.planned), charged_credits: '', running_total: '', outcome: OUTCOME.open,
        note: `${call.kind === 'price' ? 'the price test, a clip of the model test' : call.kind === 'model' ? 'a clip of the model test' : call.kind === 'bracket' ? 'a clip of the bracket test' : 'a take'}; format=${format}`,
      };
      ports.ledger.write([...rows, open]);

      let answer;
      try {
        answer = await ports.call(call, format);
      } catch (e) {
        answer = { status: 0, cost: null, bytes: null, words: `the call did not come back: ${e.message}` };
      }
      out.made += 1;
      const close = (fields) => {
        const now = ports.ledger.read();
        // The row of this call is the newest row of its take: it is closed once, and its note may be added to.
        const at = now.findLastIndex((r) => r.cue_file === call.take);
        now[at] = { ...now[at], ...fields };
        ports.ledger.write(now);
        return now;
      };
      const good = answer.status >= 200 && answer.status < 300 && answer.bytes && answer.bytes.length > 0;

      if (good) {
        const told = typeof answer.cost === 'number' && Number.isFinite(answer.cost);
        const charged = told ? answer.cost : call.planned;
        let note = `${open.note}; ${told ? `${CHARGED_FROM.header}: charged as the answer of the call itself reports` : `${CHARGED_FROM.plan}: the answer reported no cost, so the planned credits are booked`}`;
        if (!told) out.lines.push(`FOR THE MANAGER: the ledger row of ${call.take} is taken from the plan (${call.planned} credits): the answer of the call reported no cost.`);
        let stopWhy = null;
        if (call.api === 'sound' && !rows.some((r) => r.model === call.model && r.outcome === OUTCOME.kept)) {
          // The price test: the first kept call on each sound model against the stated price.
          const counted = el.statedPrices.soundCreditsPerSecond * call.seconds;
          if (!told) {
            note += `; ${STOP_MARK} the price test cannot be read, the answer reported no cost (counted on: ${counted})`;
            stopWhy = `${call.take}: the answer of the call reported no cost, so the price on ${call.model} cannot be told; buying stops`;
          } else if (Math.abs(charged - counted) >= 1) {
            note += `; ${STOP_MARK} the price differs: charged ${charged}, counted on ${counted} (${el.statedPrices.soundCreditsPerSecond} a second for ${call.seconds} s)`;
            stopWhy = `the price differs on ${call.model}: charged ${charged} for ${call.seconds} s, counted on ${counted}; buying stops and the manager gets the numbers`;
          } else {
            note += `; the price is the one counted on: ${charged} against ${counted} (${el.statedPrices.soundCreditsPerSecond} a second for ${call.seconds} s), less than one credit apart`;
          }
        }
        if (call.api === 'speech' && !rows.some((r) => r.model === call.model && r.outcome === OUTCOME.kept) && charged > el.bracketTest.stopIfFirstCallOverCredits) {
          out.lines.push(`FOR THE MANAGER: the first call of the bracket test was charged ${charged} credits, over ${el.bracketTest.stopIfFirstCallOverCredits}: the other two are not made.`);
          stopWhy = stopWhy || 'the first call of the bracket test was charged more than elevenlabs.bracketTest.stopIfFirstCallOverCredits: the other two are not made';
        }
        const closed = close({ charged_credits: String(charged), outcome: OUTCOME.kept, note });
        const file = ports.write(call, answer.bytes, format);
        const checks = ports.check(file.path, call);
        ports.record({ call, file, checks, format, charged, total: runningTotal(closed), time: open.time_mt, status: answer.status });
        out.kept.push({ take: call.take, charged, failed: checks.failed, path: file.path });
        // The row says what the machine checks found, so that a later run can read it there.
        const rowsNow = close({ note: `${note}; ${checksWords(checks.failed)}` });
        // The model test (kit/12-SOUND.md, 6): where the clip on the model in use fails a check that the
        // other model's clip passes, the manager gets one line and buying goes on.
        if (call.kind === 'price' || call.kind === 'model') {
          const pair = calls.find((c) => c.id === call.id && c.api === 'sound' && c.seconds === call.seconds && c.model !== call.model && (c.kind === 'price' || c.kind === 'model'));
          const pairRow = pair && rowsNow.find((r) => r.cue_file === pair.take && r.outcome === OUTCOME.kept && failedOf(r.note));
          if (pairRow) {
            const inUse = call.model === el.soundModel ? checks.failed : failedOf(pairRow.note);
            const other = call.model === el.soundModel ? failedOf(pairRow.note) : checks.failed;
            const only = inUse.filter((f) => !other.includes(f));
            if (only.length) out.lines.push(`FOR THE MANAGER: the clip of ${call.id} on the model in use fails a check that the other model's clip passes (${only.join(', ')}); buying goes on. Its cause is looked into and written on its record before anything else is said of it.`);
          }
        }
        ports.say(`${call.take}: kept (HTTP ${answer.status}), ${charged} credits charged, running total ${runningTotal(closed)} of ${limit}; checks ${checks.passed ? 'all passed' : `FAILED: ${checks.failed.join(', ')}`}`);
        const after = ports.afterCue({ call, file });
        if (!after.ok) return stop(`${call.take} is kept, but its commit or push did not go through (${after.why}): no further call is made`);
        if (stopWhy) return stop(stopWhy);
        break;
      }

      const client = answer.status >= 400 && answer.status < 500;
      if (client && !(answer.cost > 0)) {
        // Refused with nothing charged: a ledger row of its own with 0 charged, and no retry used up
        // (the manager's call of Dec 2, 2026, 11:31 PM MT, point 1).
        const about = refusalKind(answer.words);
        const words = String(answer.words || '').replace(/\s+/g, ' ').slice(0, 300);
        const isSoundModel = call.api === 'sound' && about === 'model' && call.model === el.soundModel;
        close({
          charged_credits: '0', outcome: OUTCOME.refused,
          note: `${open.note}; HTTP ${answer.status}, nothing charged, no retry used up; ${typeof answer.cost === 'number' ? CHARGED_FROM.header : CHARGED_FROM.refusal}; the refusal is about: ${about || 'something else'}; the service's own words are kept out of this repo and go to the lead${isSoundModel ? `; ${STOP_MARK} the account refuses elevenlabs.soundModel: no further sound call is made` : ''}`,
        });
        ports.say(`${call.take}: HTTP ${answer.status}, nothing charged; a ledger row of its own with 0 charged. The service's own words: ${words}`);
        ports.afterCue({ call, file: null });
        if (about === 'format' && formatAt + 1 < formats.length) { formatAt += 1; continue; }
        if (call.api === 'speech') {
          out.lines.push(`FOR THE MANAGER: the bracket test is skipped: the service refused ${call.model} or its call (HTTP ${answer.status}): ${words}`);
          return stop('the bracket test is skipped: the service refused its model or its call');
        }
        if (isSoundModel) {
          out.lines.push(`FOR THE MANAGER: the account refuses ${call.model}; no sound call is made. The service's own words: ${words}`);
          return stop(`the account refuses elevenlabs.soundModel (HTTP ${answer.status}): no further sound call of any kind is made`);
        }
        if (about === 'model') {
          out.lines.push(`FOR THE MANAGER: the account refuses ${call.model}, the other model of the model test; its clips are not made. The service's own words: ${words}`);
          skippedModels.add(call.model);
          break;
        }
        return stop(`${call.take}: the service refused the call (HTTP ${answer.status}): ${words}`);
      }

      // An error or a timeout whose charge cannot be told from a clean refusal: what the answer
      // reports is booked, or the planned credits where it reports none; then one retry at most.
      const told = typeof answer.cost === 'number' && Number.isFinite(answer.cost);
      close({
        charged_credits: String(told ? answer.cost : call.planned), outcome: OUTCOME.failed,
        note: `${open.note}; a failed call (HTTP ${answer.status || 'none'}); ${told ? `${CHARGED_FROM.header}: charged as the answer reports` : `${CHARGED_FROM.plan}: its charge cannot be told, so the planned credits are booked`}`,
      });
      ports.say(`${call.take}: a failed call (HTTP ${answer.status || 'none'}). The service's own words: ${String(answer.words || '').replace(/\s+/g, ' ').slice(0, 300)}`);
      if (!told) out.lines.push(`FOR THE MANAGER: the ledger row of ${call.take} is taken from the plan (${call.planned} credits): the call failed and its answer reported no cost.`);
      ports.afterCue({ call, file: null });
      if (retries > 0) { retries -= 1; ports.say(`${call.take}: the call failed; one retry (elevenlabs.callRetries)`); continue; }
      return stop(`${call.take}: the call failed and its retry is used up: ${answer.words}`);
    }
  }
  return out;
}

// A dry run: no call, no read of the service, no row. One line of facts for every call of a plan.
// `rows` are the rows of the ledger as they stand: a take the ledger holds as kept is not bought
// twice, so a run would be charged nothing for it, and the dry run counts it so. What it prints is
// what a run started now would add to the ledger at the planned credits.
export function dryRun({ calls, config, cues, rows = [], startTotal = runningTotal(rows), row = 1 }) {
  const lim = limitFor(config, row);
  let total = startTotal;
  return calls.map((c, i) => {
    const keptAlready = rows.some((r) => r.cue_file === c.take && r.outcome === OUTCOME.kept);
    const off = cues.cues.find((q) => q.id === c.id);
    const refusedRow = off && notBought(off) ? notBoughtWords(off) : null;
    const plannedNow = keptAlready || refusedRow ? 0 : c.planned;
    total += plannedNow;
    return {
      n: i + 1, kind: c.kind, take: c.take, model: c.model, text: c.text, characters: c.text.length,
      seconds: c.seconds, loop: c.loop, planned: c.planned, plannedNow, keptAlready, notBought: refusedRow, totalAfter: total,
      underLimit: lim.refusal ? false : total <= lim.limit, limit: lim.limit ?? null,
      faults: textFaults(c, config, cues),
      promptInfluence: c.promptInfluence ?? null,
    };
  });
}
