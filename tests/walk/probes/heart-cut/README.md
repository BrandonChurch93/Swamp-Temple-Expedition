# Probes of the heart cut (readings only)

Two probes that read the whole take of the tree they are run on and change no file of it. They are in no test
list and no batch: the names end in `.txt`, so no test glob takes them up.

To run one (from the root of the tree to be read; `<name>` is `n4563-ticks-and-events` or `n4572-light-and-swing`):

    cp tests/walk/probes/heart-cut/<name>.probe.ts.txt tests/walk/zz-scratch-<name>.test.ts && ACTS_OUT=/tmp/<label> npx vitest run tests/walk/zz-scratch-<name>.test.ts; mv tests/walk/zz-scratch-<name>.test.ts /tmp/

The copy must sit in `tests/walk/` while it runs (its imports are relative to that folder) and is moved out again
after; it is never committed there.

What each writes:

- `n4563-ticks-and-events`: `<ACTS_OUT>-ticks.txt` (one line a tick: the table's state, what each hand holds, where
  the table has each tool, whether the blade reads as a swing) and `<ACTS_OUT>-ev.txt` (first line `inputs <count>`,
  then every event the world answers with its tick: cues, steps, touches). About 8 MB together.
- `n4572-light-and-swing`: `<ACTS_OUT>-light.txt`, from tick 32,500 on, one line a tick: the state, the touches of
  that tick, the feet, where the light's hand and the lantern are, the lantern's shape against the body
  (`heldGap`, half the body's width on the first line), the swing's shape against the body, both hands' places.
  About 2.4 MB.

Two trees are laid side by side with `cmp` or `diff` of these files.

Read with them on Dec 12, 2026 (notes n4563, n4572, n4658): main 1b9ffa497 and the spider's mend b7de51dae alone
(41,158 ticks); the heart cut c82a2f2f2 and the cut joined with the mend, tree 1e25a939e (41,394 ticks).
