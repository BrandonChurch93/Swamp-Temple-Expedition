# The sound's page case, turned to the page that has a pack index (prepared)

engine_builder, 12:04 PM MT, Dec 11, 2026. The deputy's note n4180; the lead's term b of 11:52 AM MT.
It lands with the index (batch S2), not before: until audio/packs.json lies in the tree the turned case is red by its first line.

## What it is

- Branch agent/core-sound-index-turn, head b1781df7699a4ab90f43eae1403f4e4dfc3502c8, off main d67d8569092bb61f3da1780f36d3dcb621ba5464 (MEASURED: ls-remote, both).
- One file: tests/core/page.test.mjs, part world.sound, its one case. Lines 4822 to 4827 of main go out (6); 70 come in at the same place (git diff --numstat: 70 in, 6 out). Nothing else in the file changes: every line of the case from the opening of the page down stands as it was (the page in live mode on the small world, a second of ticks, no address under audio/ asked, nothing said but silent-world, once at the most).
- No import line is changed: what the new lines need more (the engine's reader, the ledger's reader, three calls of node:fs) they take in by import() inside the case.

## What the turned case asserts (in the order of its lines)

1. The repo holds audio/packs.json (the old line 4827 wanted none: this is the turn).
2. The engine's own reader (readPackIndex, src/capture/cue-sound.ts) takes it whole and it names a slice.
3. Placed sounds traced to row and hash: every sound of the index has an id that is cue, point, number; its cue is that cue and is a cue of sound/cues.json; audio/LEDGER.csv holds exactly one row of that id and it is kept; the allow list holds exactly one line that names the id and carries exactly one sha256; the reader's slices of the cue name the sound's pack. No take lies in the packs twice.
4. The page has this index: the scripts of the built site (the light build the case opens) hold every pack's name, and no name of a pack the index does not hold.
5. Silent cues still silent, by the engine's rule (CueSounds): a cue of the sound list with no piece plays nothing; a cue with one plays one slice of a pack the index names; nothing but a cue plays. At least one cue is silent.
6. No audio piece in the tree: of every file git knows or would take up (git ls-files, cached and others, the ignore rules kept), none is named as a sound is (18 endings), and none that lies on the disk begins as a sound file does (WAVE, Ogg, FLAC, MP3 with its tag or bare, AIFF, M4A). The index is in that list, and no line of it is 400 characters long.
7. Then, unchanged, the page: no address under audio/ is asked while no cue has sounded; nothing is said but the config's line that the world is silent.

It asserts no less than before but for line 4827 itself, which is turned about.

## What waits on tools' batch S1 (one line of mine)

- The allow list's name. The case reads it at ONE place: const ALLOWED = ['audio', 'ALLOW-LIST.csv']. That name is my guess; S1 names the file. I set the line to S1's name after S1 has landed (main merged into the branch, never rebased) and say the line.
- The allow list's form. The case asks only this of it: one line a take, the take's id (as the ledger's cue_file, such as A04.1) as a word of its own on that line, and exactly one run of 64 hex digits on it. A list in that form, comma or bar or space between, is read as it lies. A list laid out otherwise (a JSON over several lines) needs my line changed: tools to say.
- The hash is traced to the list, no further: the index as the packer writes it today (pipeline/sound/lib/pack.mjs: id, cue, type, start, length, seconds; the pack's sha256) holds no sum of a take. If S1's command writes the take's sum or the stamp (placeholder, unfixed) into the index or a text beside it, I add the line that holds them equal: tools to say where.

## What it does not prove (plainly)

- That a placed cue is HEARD on a page. On a machine where no pack stands in audio/private/packs the build is silent by the config (silent-world), as on mine and on every builder's; the page then asks for no pack. The case proves the rule in node (5) and the page's silence while no cue sounds (7).
- The sums themselves against the private tree: that is tools' check (n4180).

## Runs (MEASURED, raw logs beside this paper under red-green/)

Each: env PAGE_PART=world.sound npx vitest run tests/core/page.test.mjs, in out/work/wt-play at b1781df76, one case.

| Log | The tree | rc | Result |
|---|---|---|---|
| T-sound-turn-1.txt | as the branch lies, no index | 1 | red by name: "the repo holds no pack index (audio/packs.json): this case asks the page that has one" |
| T-sound-turn-2.txt | a SCRATCH index (2 packs, 5 takes of the ledger) and a SCRATCH allow list laid in audio/, never committed | 0 | 1 of 1 green, 12.80 s |
| T-sound-turn-3.txt, a | the scratch allow list without the line of H02.1 | 1 | red by name: "H02.1: its line of the allow list, with its one hash" |
| T-sound-turn-3.txt, b | a text file named audio/scratch-named.flac | 1 | red: the tree's list names it |
| T-sound-turn-3.txt, c | a text file audio/scratch-begins.txt whose first four letters are a FLAC's | 1 | red: the tree's list names it |
| T-sound-turn-3.txt, last | as run 2 again | 0 | 1 of 1 green, 10.43 s |

- The scratch files held no sound: text alone, the sums in the scratch allow list are sums of the takes' names. They were MOVED out of the tree after the runs to out/work/moved/sound-turn-tree/ (nothing removed); their originals lie in out/work/scratch/sound-turn-fixture/. wt-play after: clean but for its three links.
- The tree check on a whole tree (wt-play is thin): the same lines run by node in the lead's workspace clone as it lies (agent/core-state 0816e7f54, 3,142 files listed, 3,142 on the disk): none begins as a sound, none is named as one.
- NOT RUN: the page file whole (26 minutes) and the quick list on this head. The file whole is red on this head by this case until the index lies there; I run it whole, with site and take, on the head that holds the real index, on the deputy's word.

## Lines out (6), tests/core/page.test.mjs 4822 to 4827 of main d67d85690

      test('a walk page of a repo that holds no pack index is silent: it asks for no address under audio/ and warns of nothing but the config\'s own line that the world is silent', async () => {
        // The deputy's note n4122 of Dec 11, 2026, point 3. A sound at a cue is a slice of a pack that the index names
        // (src/capture/cue-sound.ts); the index is audio/packs.json, taken into the code at build time (src/main.ts).
        // The repo holds none today, and the case stands on that: it never ends green without asking. Once an index is
        // placed this line fails, and the case is then to be turned, on the lead's word, to ask the page that has one.
        expect(existsSync(rootPath('audio', 'packs.json')), 'the repo holds a pack index (audio/packs.json): this case asks a page that has none, and is to be turned on the lead\'s word, never left to fail or taken out without it').toBe(false);

## Lines in (70), at the same place

      test('a walk page of a repo that holds a pack index: every placed sound is traced to its row of the ledger and to its hash on the allow list, a cue with no piece plays nothing, no audio piece lies in the tree, and the page on which no cue has sounded asks for no address under audio/ and warns of nothing but the config\'s own line that the world is silent', async () => {
        // The deputy's notes n4122, point 3, and n4180 of Dec 11, 2026, with the lead's term of 11:52 AM MT: "It turns to
        // the page that has an index: placed cues traced to row and hash, silent cues still silent, no audio piece in the
        // tree; it asserts no less than before." A sound at a cue is a slice of a pack that the index names
        // (src/capture/cue-sound.ts); the index is audio/packs.json, text, taken into the code at build time (src/main.ts).
        // The repo holds one now, and the case stands on that: it never ends green without asking.
        expect(existsSync(rootPath('audio', 'packs.json')), 'the repo holds no pack index (audio/packs.json): this case asks the page that has one, and is never left to fail or taken out without the lead\'s word').toBe(true);
        const indexText = readFileSync(rootPath('audio', 'packs.json'), 'utf8');
        const index = JSON.parse(indexText);
        // The engine's own reader takes the index whole, and it names a slice: the world it tells of is not silent.
        const { CueSounds, readPackIndex } = await import('../../src/capture/cue-sound.ts');
        const slices = readPackIndex(index);
        expect(slices.size).toBeGreaterThan(0);
        // Placed sounds, traced to row and hash. A sound of the index is a take (`id`, as the packer writes it: the cue,
        // a point, the take's number) of the cue it sounds at, and that is a cue of the sound list (sound/cues.json). Its
        // row of the ledger (audio/LEDGER.csv, text) is there once and is kept. The allow list (ALLOWED, text, landed
        // before any piece was placed) names it on one line of its own, with one sha256 on that line: its hash. A take
        // that is not on the list is in no pack.
        const ALLOWED = ['audio', 'ALLOW-LIST.csv'];
        const { parseLedger, OUTCOME } = await import('../../pipeline/sound/lib/ledger.mjs');
        const rows = parseLedger(readFileSync(rootPath('audio', 'LEDGER.csv'), 'utf8'));
        const cueIds = JSON.parse(readFileSync(rootPath('sound', 'cues.json'), 'utf8')).cues.map((cue) => cue.id);
        expect(existsSync(rootPath(...ALLOWED)), `the allow list (${ALLOWED.join('/')}) is not there: no piece is placed without it`).toBe(true);
        const allowed = readFileSync(rootPath(...ALLOWED), 'utf8').split('\n').map((line) => ({ words: line.split(/[^A-Za-z0-9._/-]+/), sums: line.match(/\b[0-9a-f]{64}\b/g) ?? [] })).filter((line) => line.sums.length === 1);
        const placed = index.packs.flatMap((pack) => pack.sounds.map((sound) => ({ ...sound, file: pack.file })));
        expect(placed.length).toBeGreaterThan(0);
        expect(new Set(placed.map((sound) => sound.id)).size, 'a take lies in the packs twice').toBe(placed.length);
        for (const sound of placed) {
          expect(sound.id, `a sound of ${sound.file}`).toMatch(/^[^./]+\.[1-9][0-9]*$/);
          expect(sound.id.slice(0, sound.id.lastIndexOf('.')), sound.id).toBe(sound.cue);
          expect(cueIds, sound.id).toContain(sound.cue);
          expect(rows.filter((row) => row.cue_file === sound.id).map((row) => row.outcome), `${sound.id}: its row of the ledger`).toEqual([OUTCOME.kept]);
          expect(allowed.filter((line) => line.words.includes(sound.id)).map((line) => line.sums.length), `${sound.id}: its line of the allow list, with its one hash`).toEqual([1]);
          expect(slices.get(sound.cue).some((slice) => slice.file === sound.file), sound.id).toBe(true);
        }
        // The page has this index: the script of the built site holds every pack's name, and none of a pack the index does not name.
        const scripts = readdirSync(join(dirs.light, 'assets')).filter((name) => name.endsWith('.js')).map((name) => readFileSync(join(dirs.light, 'assets', name), 'utf8')).join('\n');
        for (const pack of index.packs) expect(scripts.includes(pack.file), `${pack.file} in the page's scripts`).toBe(true);
        expect([...new Set(scripts.match(/\bpack-[0-9]+\.[a-z0-9]+\b/g) ?? [])].sort()).toEqual(index.packs.map((pack) => pack.file).sort());
        // Silent cues stay silent, by the engine's own rule: a cue of the sound list that has no piece in a pack plays
        // nothing when it happens, a cue with one plays one slice of a pack the index names, and nothing but a cue plays.
        const silentCues = cueIds.filter((id) => !slices.has(id));
        expect(silentCues.length).toBe(cueIds.length - slices.size);
        expect(silentCues.length).toBeGreaterThan(0);
        const sounds = new CueSounds(slices);
        for (const id of silentCues) expect(sounds.after([{ kind: 'cue', cue: id }]), id).toEqual([]);
        for (const id of slices.keys()) expect(sounds.after([{ kind: 'cue', cue: id }]).map((slice) => [slice.cue, index.packs.some((pack) => pack.file === slice.file)]), id).toEqual([[id, true]]);
        expect(sounds.after([{ kind: 'step', cue: [...slices.keys()][0] }, { cue: [...slices.keys()][0] }])).toEqual([]);
        // No audio piece in the tree: of every file git knows here or would take up, none is named as a sound is, and
        // none that lies here begins as a sound file does (WAVE, Ogg, FLAC, an MP3 with its tag or bare, AIFF, an M4A).
        // The index tells of packs and holds none: it is text, and no line of it is long enough to hold a piece.
        const { closeSync, openSync, readSync } = await import('node:fs');
        const tree = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 }).toString('utf8').split('\0').filter(Boolean);
        expect(tree).toContain('audio/packs.json');
        expect(tree.filter((file) => /\.(wav|wave|mp3|ogg|oga|opus|flac|m4a|aac|aif|aiff|aifc|wma|weba|caf|ac3|amr|mka)$/i.test(file))).toEqual([]);
        const begins = (file) => {
          const first = Buffer.alloc(12);
          const from = openSync(join(ROOT, file), 'r');
          try {
            readSync(from, first, 0, 12, 0);
          } finally {
            closeSync(from);
          }
          const at = (start, word) => first.toString('latin1', start, start + word.length) === word;
          return (at(0, 'RIFF') && at(8, 'WAVE')) || at(0, 'OggS') || at(0, 'fLaC') || at(0, 'ID3') || (at(0, 'FORM') && (at(8, 'AIFF') || at(8, 'AIFC'))) || (at(4, 'ftyp') && at(8, 'M4A')) || (first[0] === 0xff && (first[1] & 0xe6) === 0xe2);
        };
        const lying = tree.filter((file) => statSync(join(ROOT, file), { throwIfNoEntry: false })?.isFile());
        expect(lying.length).toBeGreaterThan(0);
        expect(lying.filter(begins)).toEqual([]);
        expect(Math.max(...indexText.split('\n').map((line) => line.length))).toBeLessThan(400);

## The mend of the deputy's note n4196 (1:35 PM MT, Dec 11, 2026): the allow list in the form of batch S1

A new commit on the same branch: agent/core-sound-index-turn 33a1592db3fee0c5bf4a4e69d833be65bec45fa0, on b1781df7699a4ab90f43eae1403f4e4dfc3502c8. It changes what a test proves and waits on its branch for batch S2 and the lead's ruling.

- Against b1781df76: 32 lines in, 4 out, all inside the same case. Against main d67d85690: 98 in, the same 6 out as before. Nothing else in the file changes: lines 1 to 4821 and the file's last 49 lines are main's.
- The reader takes ONE sum a line: the column sha256, the take's own, the first of the line's sums. The column ship_sha256 is read and held to nothing.
- What it asks more than b1781df76: the list's columns by name; no take on the list twice; the list's two head lines (repo, head of 40 hex digits); the index's placing equal to { status placeholder, repo, head, allowList audio/ALLOW-LIST.csv, allowListSha256 the sum of the file as it lies }; each placed sound's row and takeSha256 equal to its line's; status placeholder; fix one of "unfixed", "mended before the placing"; the index's silentCues equal to the cues with no sound; every take of the list placed or among the index's silent takes with a reason, its row and its cue; none twice.
- What it asks less: nothing. The 4 lines out are two lines of comment, the old reader of the list and the old question of a sound's line (a line of the list with the take's name and exactly one sum); the new question holds the same sound to one line of the list with its row, its cue and its sum.
- One thing it lets by, by design: a kept take that the list lacks may stand in the index's silent takes (tools' placing writes "it is not on the allow list" there). It is in no pack: the case holds every placed sound to a line of the list.

### Runs of the mend (MEASURED; out/work/wt-play at 33a1592db, then put back to 609b3e776; raw: red-green/T-sound-mend-1.txt to 9.txt)

Each: env PAGE_PART=world.sound npx vitest run tests/core/page.test.mjs. The index is SCRATCH, in the new form (6 takes placed, 51 silent, 160 silent cues); the allow list is tools' own text from agent/tools-sound-placing 8164ac8cada5ce47e23f932bd179f17bb9927e7c (sha256 ad0ab12f3b60c80531ed479d2911bb7c555821a7bd9b2daca712eb5e232cf579, 57 lines of takes, ten with two sums). Both were laid in the tree for a run and moved to out/work/moved/sound-turn-tree/ after it; neither is committed.

| Run | The tree | RC | What it says |
|---|---|---|---|
| 1 | as it is: no index, no list | 1 | red by name: "the repo holds no pack index (audio/packs.json)" |
| 2 | scratch index, tools' list | 0 | 1 of 1 green |
| 3 | a: C01.1's takeSha256 is another sum | 1 | "C01.1: its row and its hash, as the index says them" |
| 4 | b: C05.1's status is approved | 1 | "C05.1: what the index names it: expected 'approved' to be 'placeholder'" |
| 5 | c: L01.1 neither placed nor among the silent takes | 1 | "takes of the allow list that the index does not tell of: expected [ 'L01.1' ]" |
| 6 | d: silentCues lacks A01 | 1 | the two lists of cues differ: A01 is missing from the index's |
| 7 | e: placing names another head | 1 | the placing differs from the list's |
| 8 | f: the list without H02.1's line | 1 | the placing differs (the list's sum is no longer the index's); the case stops there, before H02.1's own line is asked |
| 9 | scratch index, tools' list | 0 | 1 of 1 green |

- NOT RUN: the case on the real index (there is none before S2); the whole page file on this head.
- Merges, by git merge-tree, nothing pushed: with tools' S1 branch 8164ac8ca no conflict (tree 64aea1f7959d9bb5e9166d3cb94ed3bccf0d41c5); with near's band branch 98357acf5 no conflict (tree 7d9813da14a6b0414b39b3ec720dd944687448d6).

### Lines out (4), of b1781df76

```
    // before any piece was placed) names it on one line of its own, with one sha256 on that line: its hash. A take
    // that is not on the list is in no pack.
    const allowed = readFileSync(rootPath(...ALLOWED), 'utf8').split('\n').map((line) => ({ words: line.split(/[^A-Za-z0-9._/-]+/), sums: line.match(/\b[0-9a-f]{64}\b/g) ?? [] })).filter((line) => line.sums.length === 1);
      expect(allowed.filter((line) => line.words.includes(sound.id)).map((line) => line.sums.length), `${sound.id}: its line of the allow list, with its one hash`).toEqual([1]);
```

### Lines in (32)

```
    // before any piece was placed; its form is the one of batch S1, the deputy's note n4196: head lines begin with #,
    // two of them name the private repo and its head; then the columns, then one line a take) names it on one line,
    // with the same row and cue and with its hash: the sum of the take as it was bought, the first of the line's sums.
    // The index says the same row and the same hash of the sound, and names it a placeholder, mended or not: nothing
    // else is said of a sound. A take that is not on the list is in no pack.
    const allowLines = readFileSync(rootPath(...ALLOWED), 'utf8').split('\n').filter((line) => line.trim() !== '');
    const headLine = (word) => allowLines.filter((line) => line.startsWith(`# ${word}: `)).map((line) => line.slice(`# ${word}: `.length).trim());
    const [columns, ...lines] = allowLines.filter((line) => !line.startsWith('#')).map((line) => line.split(','));
    expect(columns).toEqual(['ledger_row', 'cue', 'take', 'sha256', 'ship_sha256']);
    const allowed = lines.map(([row, cue, take, sha256, shipSha256]) => ({ row: Number(row), cue, take, sha256, shipSha256 }));
    expect(allowed.length).toBeGreaterThan(0);
    expect(new Set(allowed.map((line) => line.take)).size, 'a take stands on the allow list twice').toBe(allowed.length);
    for (const line of allowed) expect(line.sha256, `${line.take}: its sum on the allow list`).toMatch(/^[0-9a-f]{64}$/);
    // The index names the list it was placed by: this file, by its own sum, and the private repo and head the list names.
    expect(headLine('repo').length).toBe(1);
    expect(headLine('head').map((head) => /^[0-9a-f]{40}$/.test(head))).toEqual([true]);
    expect(index.placing).toEqual({ status: 'placeholder', repo: headLine('repo')[0], head: headLine('head')[0], allowList: ALLOWED.join('/'), allowListSha256: createHash('sha256').update(readFileSync(rootPath(...ALLOWED))).digest('hex') });
      const row = rows.findIndex((line) => line.cue_file === sound.id) + 1;
      const onList = allowed.filter((line) => line.take === sound.id);
      expect(onList.map((line) => [line.row, line.cue]), `${sound.id}: its one line of the allow list, with its row and its cue`).toEqual([[row, sound.cue]]);
      expect([sound.row, sound.takeSha256], `${sound.id}: its row and its hash, as the index says them`).toEqual([row, onList[0].sha256]);
      expect(sound.status, `${sound.id}: what the index names it`).toBe('placeholder');
      expect(['unfixed', 'mended before the placing'], `${sound.id}: its fix`).toContain(sound.fix);
    // Silent, listed: the index's own list of the silent cues is this one, and every take of the allow list is placed
    // or stands in the index's list of the silent takes with its reason, its row and its cue, and no take stands in
    // both or twice. (The placing may name there a kept take that the list lacks: it is in no pack, as asked above.)
    expect([...index.silentCues].sort()).toEqual([...silentCues].sort());
    for (const entry of index.silent) expect(typeof entry.why === 'string' && entry.why !== '', `${entry.take}: why it stays silent`).toBe(true);
    const told = [...placed.map((sound) => sound.id), ...index.silent.map((entry) => entry.take)];
    expect(new Set(told).size, 'a take is placed and silent, or named twice').toBe(told.length);
    expect(allowed.filter((line) => !told.includes(line.take)).map((line) => line.take), 'takes of the allow list that the index does not tell of').toEqual([]);
    for (const entry of index.silent) for (const line of allowed.filter((one) => one.take === entry.take)) expect([entry.row, entry.cue], `${entry.take}: silent, with its row and its cue`).toEqual([line.row, line.cue]);
```
