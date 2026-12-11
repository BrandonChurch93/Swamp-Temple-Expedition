// The distance within which a take message shows (the lead's rulings of Dec 11, 2026, 8:31 and 9:41 AM MT, ASK 24
// and ASK 27): one named key of the config, `messages.takeWithinM`, measured flat from the walker's eyes to where
// a hand takes the thing. Within it the message of a thing that waits shows; beyond it the message does not show.
// Both sides are held here, each place reckoned from the config and the layout: no distance is written in this file.
// WHY: at the landing the two take messages showed from the boat, some ten metres off, their capitals about three
// pixels high (src/perform/start-words-far.test.ts holds that side on the real landing).
// NOT held here: how tall the letters are where a message first shows (the lead's term 3 of 9:41 AM: his 12 px
// does not bind a take message), the real landing, the page, any picture.
// Each test here fails on a broken copy of what it guards.
import { describe, expect, it } from 'vitest';
import type { Vec3 } from '../walk/contract.ts';
import type { WalkSources } from '../walk/sources.ts';
import type { ToolRow } from '../walk/types.ts';
import { wordsOf, type Message } from './messages.ts';
import { letterHeightOf, takeWithinOf } from './numbers.ts';
import { foundPose, gripPoint } from './places.ts';
import { Walk, sources } from './testing.ts';

const items = sources.config.messages.items as readonly { thing: string; take: string }[];
const withinM = (sources.config as unknown as { messages: { takeWithinM: number } }).messages.takeWithinM;
const toolOf = (w: Walk, id: string): ToolRow => w.world.table.tools.find((t) => t.id === id) as ToolRow;
const gripOf = (w: Walk, id: string): Vec3 => gripPoint(w.world, toolOf(w, id), foundPose(w.world, toolOf(w, id)));
const flatM = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[2] - b[2]);
const take = (w: Walk, id: string): Message => w.hands.messages.find((m) => m.id === `${id}.take`) as Message;
/** The sources with the key set to a test's own distance, so that a test shows the hands read the key and hold no distance of their own. */
function withTakeWithin(m: unknown): WalkSources {
  const messages = (sources.config as unknown as { messages: object }).messages;
  return { ...sources, config: { ...sources.config, messages: { ...messages, takeWithinM: m } } as unknown as WalkSources['config'] };
}
/** The words of the hands for eyes put at a place, in a world as it is made: what the hands would say to a walker whose eyes stood there. */
const wordsAt = (w: Walk, eyes: Vec3): Message[] => wordsOf(w.world, w.table, w.hands.things, eyes, [], {}, false, true).messages;

describe('the distance within which the words to take a thing show', () => {
  it('is messages.takeWithinM of the config, a length above 0 that the hands read and never replace', () => {
    expect(items.length).toBeGreaterThan(0);
    expect(takeWithinOf(new Walk().world)).toBe(withinM);
    expect(withinM).toBeGreaterThan(0);
    for (const none of [undefined, 0, -withinM, `${withinM}`]) expect(() => new Walk({ sources: withTakeWithin(none) }), String(none)).toThrow(/messages\.takeWithinM/);
  });

  it('holds both sides: a letter\'s height within it the words of a thing that waits show, a letter\'s height beyond it they do not, measured flat', () => {
    const w = new Walk();
    const stepM = letterHeightOf(w.world);
    const start = w.state.walker.head.p;
    for (const item of items) {
      const grip = gripOf(w, item.thing);
      const awayM = flatM(start, grip);
      expect(awayM, `${item.thing}: the walker starts off its thing`).toBeGreaterThan(0);
      const way = [(start[0] - grip[0]) / awayM, (start[2] - grip[2]) / awayM];
      /** Eyes at the height of the walker's own, `m` flat from where a hand takes the thing, on the side he starts on. */
      const eyesAt = (m: number, upM = 0): Vec3 => [grip[0] + way[0] * m, start[1] + upM, grip[2] + way[1] * m];
      const at = (eyes: Vec3): Message => wordsAt(w, eyes).find((m) => m.id === `${item.thing}.take`) as Message;
      const [inside, outside] = [at(eyesAt(withinM - stepM)), at(eyesAt(withinM + stepM))];
      expect(inside.text).toBe(item.take);
      expect(inside.showing, `${inside.id}, ${withinM - stepM} m off`).toBe(true);
      expect(outside.showing, `${outside.id}, ${withinM + stepM} m off`).toBe(false);
      // Beyond it the line keeps its place beside the thing and says why it does not show; it is drawn by no one.
      expect(outside.at).not.toBeNull();
      expect(outside.why).toContain(String(withinM));
      // Flat: eyes as far above the thing again as the key is long are no farther off by this measure.
      expect(at(eyesAt(withinM - stepM, withinM)).showing, `${inside.id}, eyes ${withinM} m higher`).toBe(true);
      expect(at(eyesAt(withinM + stepM, -withinM)).showing, `${outside.id}, eyes ${withinM} m lower`).toBe(false);
      // Near the thing, at every share of the distance, they show.
      for (const share of [1, 2, 3].map((k) => k / 4)) expect(at(eyesAt(withinM * share)).showing, `${inside.id}, ${withinM * share} m off`).toBe(true);
    }
  });

  it('come to a walker who walks in at the tick he is within it and no sooner, whatever length the key has', () => {
    const plain = new Walk();
    // A key of the test's own: half of how far the walker starts from the nearer thing, so that he starts beyond it.
    const startM = Math.min(...items.map((i) => flatM(plain.state.walker.head.p, gripOf(plain, i.thing))));
    const ownM = startM / 2;
    const w = new Walk({ sources: withTakeWithin(ownM) });
    for (const item of items) {
      expect(take(w, item.thing).showing, `${item.thing}.take at the start, ${startM} m off with a key of ${ownM} m`).toBe(false);
      expect(w.table.tools[item.thing]).toBe('found');
    }
    const first = items[0];
    const grip = gripOf(w, first.thing);
    let before = flatM(w.state.walker.head.p, grip);
    let came = false;
    w.walkTo(grip, () => {
      const now = flatM(w.state.walker.head.p, grip);
      const shows = take(w, first.thing).showing;
      // Shown is within, not shown is beyond: at every tick of the walk in.
      expect(shows, `${first.thing}.take at tick ${w.state.tick}, ${now} m off with a key of ${ownM} m`).toBe(now <= ownM);
      if (shows && !came) { came = true; expect(before, `the tick before it came, ${before} m off`).toBeGreaterThan(ownM); }
      before = now;
      return shows;
    });
    expect(came, `the walker came within ${ownM} m of the ${first.thing}`).toBe(true);
    // In the same place, with the config's own key in place of the test's, the words of the start are told by the config's length alone.
    for (const item of items) expect(take(plain, item.thing).showing, `${item.thing}.take at the start with the config's key`).toBe(flatM(plain.state.walker.head.p, gripOf(plain, item.thing)) <= withinM);
  });
});
