# n4138: one page run on a merged tree, nothing pushed

Written 8:07 AM MT, Dec 11, 2026, from the clock. MEASURED; the figures are read from the logs by code.

- The tree: main `8fe9fadfb6477d33cfddfa825007d47a28b8704d`, clean, detached; then in ONE call
  `git merge --no-ff --no-commit origin/agent/hero-bed-case origin/agent/hero-bed-take
  origin/agent/roomwater-torrents-source` (`95341ef7f`, `cd584184e`, `5eb0b89ef`): RC 0, no conflict
  (`raw/n4138-merge.txt`). The merge was never committed and was aborted after the run. Nothing was pushed.
- `npm run parts`: RC 0. It CHANGED `parts/PARTS.json`: 2 lines in, 2 out, the two counts alone (9 stand-in
  and 337 built became 8 and 338). `node tools/parts.mjs --check` after it: RC 0.
- `git write-tree`: `ea71386fa19bdcf1884668b998edbb1c00cfd86a` as merged, before the command;
  `a1e88937fab76d9ab32e037576ffc8fbfcf1e74b` with the register as the command wrote it. The runs were on the second.
- `npm run build -- --mode working`, once: RC 0, 8 s.
- No switch and no variable was set by me. Nothing was run twice. Nothing was mended.

| File, by `npm test -- <file>` | RC | Count line | Seconds | Start (MT) |
|---|---|---|---|---|
| `tests/core/page.test.mjs`, whole and alone | 0 | Tests 84 passed (84) | 1117 | 7:46:15 AM |
| `tests/core/site.test.mjs`, once | 0 | Tests 15 passed (15) | 110 | 8:04:52 AM |

Free disk, read every 5 s: 1,492 MB before the build, 1,489 after it and at the end. Least during the page file:
745 MB. Least during the site file: 346 MB, in two readings at about 8:06:26 and 8:06:31 AM, near that file's
end: UNDER the floor of 600 MB for some ten seconds. The file ended green and left nothing behind. My runner
asks 940 MB free before a file; that did not foresee what the site file takes at its end. The memory disk
(`/dev/shm`): 1,872 MB free throughout.
