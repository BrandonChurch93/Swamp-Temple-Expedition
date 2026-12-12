# n4375 point 2: the record that names the head of the band's "before" site (read 12:15 AM MT, Dec 12, by the clock; a first writing said 12:17, a guess, mended at 12:15 AM MT)

Nothing here is written after the fact but this page; the record itself was pushed at the time.

RECORD: branch agent/scenes-near-report, file play/band/build-before.log
(blob ec179b20f50dd93c98eebca8369fe0f735beff66; last changed by commit b1634d871fa72df6bf7b3e58e4f171219482a019,
committed Dec 11 20:52 +0000 = 1:52 PM MT; still the same blob at the report head 111be5040e6afd41dc1acaf3f6679a72c99bd144).

- line 2: START Fri Dec 11 13:51:31 MST 2026
- line 4: TREE-FILES-AS-AT d67d85690: index.html src/capture/desktop.ts src/capture/pause.ts
- line 5: COMMAND npm run build -- --mode working
- line 12: RC 0
- line 13: MOVED dist (built as d67d85690) to out/work/near/band/dist-before
- line 15: HEAD 98357acf572c69a5df896203b635d6f181d56e20

SAID PLAINLY (MEASURED from the log and by git diff): the site was NOT built in a checkout of d67d85690.
It was built in ste-pairs at the band's head 98357acf5 with three files put back as they stand at d67d85690
(line 4). git diff --name-only d67d85690 98357acf5 reads four files: those three and tests/core/page.test.mjs.
So the tree that was built differs from d67d85690's tree in tests/core/page.test.mjs alone.
RECKONED, not measured: a build does not read tests/, so the site equals a build of d67d85690.
NOT in the record: the command that put the three files back (line 4 names the files and the head, not the command),
and no sum of the built site. Both heads are on GitHub: d67d85690 inside main, 98357acf5 the head of agent/scenes-near-band.

The folder now: /dev/shm/near-moved/band-dist-before-d67d85690, 703 files, 342 MB (moved there by n4190's word,
play/cases/n4207.md lines 55-56). The two probes that read it name the head in full:
play/band/probe5-before.log lines 2-3, play/band/probe6-before.log lines 2-3.

Whether that record is enough for the lead's word is the deputy's and the lead's to say. It stays until then.
