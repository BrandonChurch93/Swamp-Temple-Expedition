// The tests of the creatures that watch the performer's whole take: one file, so that the take is stepped once for
// all of them (the lead's note n2550 of Dec 4, 2026, point 7). Each part hands its watcher to ./whole-take.ts as it
// is read; that file plays the take once before any test runs. The tests themselves are in the parts, unchanged:
//   ./alligator-gives-way-take.part.ts   the alligator's giving way against the performer's whole walk
//   ./spider-falls-aside.part.ts         the spider falls aside of his way; the cues of the stand-off
//   ./alligator-escape-marks.part.ts     the escape's two hand the water a mark at every tick they make off afloat
//   ./alligator-rest-up-take.part.ts     the take has the same sum with the alligator's restUpM and escapeDrawnDownM and with 0 in their place
//   ./passes-take.part.ts               the take comes to every beat of the alligator and the spider, goes on from each, and nothing sets the walker back
import './alligator-gives-way-take.part.ts';
import './spider-falls-aside.part.ts';
import './alligator-escape-marks.part.ts';
import './alligator-rest-up-take.part.ts';
import './passes-take.part.ts';
