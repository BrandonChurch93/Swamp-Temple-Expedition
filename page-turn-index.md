# The pack index and the page's turned sound case, one batch (note n4223)

Written 6:48 PM MT, Dec 11, by engine_builder. Branch agent/core-sound-index-turn, head
966f09e8031bb24d8f1e9dddeb5c1a4730414081. Nothing here is marked built or complete. Every figure is MEASURED on this
machine, where no pack stands, unless it is labelled otherwise.

## 1. The branch

| commit | what |
| --- | --- |
| b1781df76, 33a1592db | the turn of the sound case (before today's merges) |
| a260e6144f455e31db7ccf3cb76f666aeea4cd65 | merge of main 2f62d0b374dfc52ef0f1772267e70fc49360b036 |
| d3f1c341e6b34c092c4085dee8c8485af896509f | merge of main 13767c9c23b972231e8baeab2f16a6e06af99ab8, no rebase, no file changed by hand |
| 966f09e8031bb24d8f1e9dddeb5c1a4730414081 | audio/packs.json, that one file, nothing else |

Pushed; the remote reads 966f09e8031bb24d8f1e9dddeb5c1a4730414081.

Against main 13767c9c2 the branch differs in two files (git diff --numstat):

| file | lines in | lines out |
| --- | --- | --- |
| audio/packs.json (new) | 813 | 0 |
| tests/core/page.test.mjs | 98 | 6 |

The one test file touched is tests/core/page.test.mjs, in one place (one hunk), the one case of the part world.sound.
No other case is changed; no case is added or taken out (89 cases, as on main).

## 2. The index

audio/packs.json is the file attached to n4223, laid in byte for byte: cmp against the attachment RC 0; sha256 of the
file in the tree and of the blob in the commit, both
bf4f419720c536f38bca002eda169c3b0fd55aaeb45cbefc047a75d110c45246, the sum the note names. 21,850 bytes, 813 lines,
text. Read by code: 1 pack (pack-01.flac), 56 sounds of 56 cues, 110 silent cues, 1 silent take; the sound list has
166 cues. Its allowListSha256, ad0ab12f3b60c80531ed479d2911bb7c555821a7bd9b2daca712eb5e232cf579, is the sha256 of
audio/ALLOW-LIST.csv on this head.

## 3. The runs on 966f09e80 (raws in red-green/page-turn-index/)

| what | command | RC | result |
| --- | --- | --- | --- |
| types | npx tsc --noEmit | 0 | no line said |
| the page file parses | node --check tests/core/page.test.mjs | 0 | no line said |
| the recipe build | npm run build -- --mode working | 0 | 703 files in dist, no dist/audio, no public/audio |
| the part world.sound, once | env PAGE_PART=world.sound npx vitest run tests/core/page.test.mjs | 0 | 1 passed (1), the case 2840 ms, 17.30 s |
| a probe of mine, no case | node turn-cue-probe.mjs (the light site) | 0 | see 4 |

The build's sound line, word for word:

    [plugin showcase-sound-packs] sound: NO PACK, 0 pieces, 0 bytes: no sound packs stand in the private sound repo on this machine; the world of this build is silent

and the config's line beside it:

    [plugin showcase-facts] config: silent-world: No sound packs stand in audio/private/packs/: the world this build makes is silent.

The page file builds its own two sites (shipped and light) by the same config, with no word of the mode; the recipe
build above is a third, made for its sound line. All three are silent here.

## 4. What the page does where the index stands and the pack does not

- The build is silent: the built script holds silentWorld true (read in dist/assets/index-*.js). The index is in the
  script all the same: the name pack-01.flac stands in it once, and no other pack name.
- The page then makes no player for cues at all (src/main.ts, cueSounds: it returns nothing where the world is
  silent). It does NOT ask for the pack: of the files the browser lists, the addresses handed to fetch and the
  requests heard after the page opened, none lies under audio/ (the case asks this, and it holds). Nothing answers,
  since nothing is asked.
- It says one line, the config's silent-world warning, once.
- Does any case see the pack? No. The turned case reads the index, the ledger, the allow list and the sound list as
  text, asks the engine's own reader and rule in node (a placed cue plays one slice of a pack the index names, a
  silent cue plays nothing, nothing but a cue plays), asks that the built scripts name every pack of the index and
  no other, that no audio piece lies in the tree, and that the page on which no cue has sounded asks for nothing
  under audio/. It never opens, fetches or decodes pack-01.flac.
- So the turned case does NOT need the pack: it is green here without one.

Where the pack stands (the lead's clone): UNKNOWN, not run by me. What I can measure toward it: there the build is
not silent, the page makes the cue player, and a pack is fetched only when a placed cue sounds. The case's last
lines forbid any address under audio/ in the first second of a standing visitor's walk on the light site. My probe
on the light site of this head: a standing visitor's run holds 0 events through tick 61, 0 through tick 304 and 0
through tick 902; nothing under audio/ was asked. So no cue sounds in the case's window, and by that the case's
last lines should hold with the pack too; the silent-world line is then not said, which the case allows (one line
at the most). That is a reading from a silent build, not a run with the pack.

## 5. For the lead (ASK 29 b): the six lines out, word for word, and what stands in their place

The six lines taken out of tests/core/page.test.mjs (old, from main 13767c9c2; each begins with the diff's minus):

    -  test('a walk page of a repo that holds no pack index is silent: it asks for no address under audio/ and warns of nothing but the config\'s own line that the world is silent', async () => {
    -    // The deputy's note n4122 of Dec 11, 2026, point 3. A sound at a cue is a slice of a pack that the index names
    -    // (src/capture/cue-sound.ts); the index is audio/packs.json, taken into the code at build time (src/main.ts).
    -    // The repo holds none today, and the case stands on that: it never ends green without asking. Once an index is
    -    // placed this line fails, and the case is then to be turned, on the lead's word, to ask the page that has one.
    -    expect(existsSync(rootPath('audio', 'packs.json')), 'the repo holds a pack index (audio/packs.json): this case asks a page that has none, and is to be turned on the lead\'s word, never left to fail or taken out without it').toBe(false);

The 98 lines put in at the same place (new, on 966f09e80; each begins with the diff's plus). The first is the new
title, the next five the new comment, the seventh the first check turned from "no index" to "an index":

    +  test('a walk page of a repo that holds a pack index: every placed sound is traced to its row of the ledger and to its hash on the allow list, a cue with no piece plays nothing, no audio piece lies in the tree, and the page on which no cue has sounded asks for no address under audio/ and warns of nothing but the config\'s own line that the world is silent', async () => {
    +    // The deputy's notes n4122, point 3, and n4180 of Dec 11, 2026, with the lead's term of 11:52 AM MT: "It turns to
    +    // the page that has an index: placed cues traced to row and hash, silent cues still silent, no audio piece in the
    +    // tree; it asserts no less than before." A sound at a cue is a slice of a pack that the index names
    +    // (src/capture/cue-sound.ts); the index is audio/packs.json, text, taken into the code at build time (src/main.ts).
    +    // The repo holds one now, and the case stands on that: it never ends green without asking.
    +    expect(existsSync(rootPath('audio', 'packs.json')), 'the repo holds no pack index (audio/packs.json): this case asks the page that has one, and is never left to fail or taken out without the lead\'s word').toBe(true);
    +    const indexText = readFileSync(rootPath('audio', 'packs.json'), 'utf8');
    +    const index = JSON.parse(indexText);
    +    // The engine's own reader takes the index whole, and it names a slice: the world it tells of is not silent.
    +    const { CueSounds, readPackIndex } = await import('../../src/capture/cue-sound.ts');
    +    const slices = readPackIndex(index);
    +    expect(slices.size).toBeGreaterThan(0);
    +    // Placed sounds, traced to row and hash. A sound of the index is a take (`id`, as the packer writes it: the cue,
    +    // a point, the take's number) of the cue it sounds at, and that is a cue of the sound list (sound/cues.json). Its
    +    // row of the ledger (audio/LEDGER.csv, text) is there once and is kept. The allow list (ALLOWED, text, landed
    +    // before any piece was placed; its form is the one of batch S1, the deputy's note n4196: head lines begin with #,
    +    // two of them name the private repo and its head; then the columns, then one line a take) names it on one line,
    +    // with the same row and cue and with its hash: the sum of the take as it was bought, the first of the line's sums.
    +    // The index says the same row and the same hash of the sound, and names it a placeholder, mended or not: nothing
    +    // else is said of a sound. A take that is not on the list is in no pack.
    +    const ALLOWED = ['audio', 'ALLOW-LIST.csv'];
    +    const { parseLedger, OUTCOME } = await import('../../pipeline/sound/lib/ledger.mjs');
    +    const rows = parseLedger(readFileSync(rootPath('audio', 'LEDGER.csv'), 'utf8'));
    +    const cueIds = JSON.parse(readFileSync(rootPath('sound', 'cues.json'), 'utf8')).cues.map((cue) => cue.id);
    +    expect(existsSync(rootPath(...ALLOWED)), `the allow list (${ALLOWED.join('/')}) is not there: no piece is placed without it`).toBe(true);
    +    const allowLines = readFileSync(rootPath(...ALLOWED), 'utf8').split('\n').filter((line) => line.trim() !== '');
    +    const headLine = (word) => allowLines.filter((line) => line.startsWith(`# ${word}: `)).map((line) => line.slice(`# ${word}: `.length).trim());
    +    const [columns, ...lines] = allowLines.filter((line) => !line.startsWith('#')).map((line) => line.split(','));
    +    expect(columns).toEqual(['ledger_row', 'cue', 'take', 'sha256', 'ship_sha256']);
    +    const allowed = lines.map(([row, cue, take, sha256, shipSha256]) => ({ row: Number(row), cue, take, sha256, shipSha256 }));
    +    expect(allowed.length).toBeGreaterThan(0);
    +    expect(new Set(allowed.map((line) => line.take)).size, 'a take stands on the allow list twice').toBe(allowed.length);
    +    for (const line of allowed) expect(line.sha256, `${line.take}: its sum on the allow list`).toMatch(/^[0-9a-f]{64}$/);
    +    // The index names the list it was placed by: this file, by its own sum, and the private repo and head the list names.
    +    expect(headLine('repo').length).toBe(1);
    +    expect(headLine('head').map((head) => /^[0-9a-f]{40}$/.test(head))).toEqual([true]);
    +    expect(index.placing).toEqual({ status: 'placeholder', repo: headLine('repo')[0], head: headLine('head')[0], allowList: ALLOWED.join('/'), allowListSha256: createHash('sha256').update(readFileSync(rootPath(...ALLOWED))).digest('hex') });
    +    const placed = index.packs.flatMap((pack) => pack.sounds.map((sound) => ({ ...sound, file: pack.file })));
    +    expect(placed.length).toBeGreaterThan(0);
    +    expect(new Set(placed.map((sound) => sound.id)).size, 'a take lies in the packs twice').toBe(placed.length);
    +    for (const sound of placed) {
    +      expect(sound.id, `a sound of ${sound.file}`).toMatch(/^[^./]+\.[1-9][0-9]*$/);
    +      expect(sound.id.slice(0, sound.id.lastIndexOf('.')), sound.id).toBe(sound.cue);
    +      expect(cueIds, sound.id).toContain(sound.cue);
    +      expect(rows.filter((row) => row.cue_file === sound.id).map((row) => row.outcome), `${sound.id}: its row of the ledger`).toEqual([OUTCOME.kept]);
    +      const row = rows.findIndex((line) => line.cue_file === sound.id) + 1;
    +      const onList = allowed.filter((line) => line.take === sound.id);
    +      expect(onList.map((line) => [line.row, line.cue]), `${sound.id}: its one line of the allow list, with its row and its cue`).toEqual([[row, sound.cue]]);
    +      expect([sound.row, sound.takeSha256], `${sound.id}: its row and its hash, as the index says them`).toEqual([row, onList[0].sha256]);
    +      expect(sound.status, `${sound.id}: what the index names it`).toBe('placeholder');
    +      expect(['unfixed', 'mended before the placing'], `${sound.id}: its fix`).toContain(sound.fix);
    +      expect(slices.get(sound.cue).some((slice) => slice.file === sound.file), sound.id).toBe(true);
    +    }
    +    // The page has this index: the script of the built site holds every pack's name, and none of a pack the index does not name.
    +    const scripts = readdirSync(join(dirs.light, 'assets')).filter((name) => name.endsWith('.js')).map((name) => readFileSync(join(dirs.light, 'assets', name), 'utf8')).join('\n');
    +    for (const pack of index.packs) expect(scripts.includes(pack.file), `${pack.file} in the page's scripts`).toBe(true);
    +    expect([...new Set(scripts.match(/\bpack-[0-9]+\.[a-z0-9]+\b/g) ?? [])].sort()).toEqual(index.packs.map((pack) => pack.file).sort());
    +    // Silent cues stay silent, by the engine's own rule: a cue of the sound list that has no piece in a pack plays
    +    // nothing when it happens, a cue with one plays one slice of a pack the index names, and nothing but a cue plays.
    +    const silentCues = cueIds.filter((id) => !slices.has(id));
    +    expect(silentCues.length).toBe(cueIds.length - slices.size);
    +    expect(silentCues.length).toBeGreaterThan(0);
    +    // Silent, listed: the index's own list of the silent cues is this one, and every take of the allow list is placed
    +    // or stands in the index's list of the silent takes with its reason, its row and its cue, and no take stands in
    +    // both or twice. (The placing may name there a kept take that the list lacks: it is in no pack, as asked above.)
    +    expect([...index.silentCues].sort()).toEqual([...silentCues].sort());
    +    for (const entry of index.silent) expect(typeof entry.why === 'string' && entry.why !== '', `${entry.take}: why it stays silent`).toBe(true);
    +    const told = [...placed.map((sound) => sound.id), ...index.silent.map((entry) => entry.take)];
    +    expect(new Set(told).size, 'a take is placed and silent, or named twice').toBe(told.length);
    +    expect(allowed.filter((line) => !told.includes(line.take)).map((line) => line.take), 'takes of the allow list that the index does not tell of').toEqual([]);
    +    for (const entry of index.silent) for (const line of allowed.filter((one) => one.take === entry.take)) expect([entry.row, entry.cue], `${entry.take}: silent, with its row and its cue`).toEqual([line.row, line.cue]);
    +    const sounds = new CueSounds(slices);
    +    for (const id of silentCues) expect(sounds.after([{ kind: 'cue', cue: id }]), id).toEqual([]);
    +    for (const id of slices.keys()) expect(sounds.after([{ kind: 'cue', cue: id }]).map((slice) => [slice.cue, index.packs.some((pack) => pack.file === slice.file)]), id).toEqual([[id, true]]);
    +    expect(sounds.after([{ kind: 'step', cue: [...slices.keys()][0] }, { cue: [...slices.keys()][0] }])).toEqual([]);
    +    // No audio piece in the tree: of every file git knows here or would take up, none is named as a sound is, and
    +    // none that lies here begins as a sound file does (WAVE, Ogg, FLAC, an MP3 with its tag or bare, AIFF, an M4A).
    +    // The index tells of packs and holds none: it is text, and no line of it is long enough to hold a piece.
    +    const { closeSync, openSync, readSync } = await import('node:fs');
    +    const tree = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 }).toString('utf8').split('\0').filter(Boolean);
    +    expect(tree).toContain('audio/packs.json');
    +    expect(tree.filter((file) => /\.(wav|wave|mp3|ogg|oga|opus|flac|m4a|aac|aif|aiff|aifc|wma|weba|caf|ac3|amr|mka)$/i.test(file))).toEqual([]);
    +    const begins = (file) => {
    +      const first = Buffer.alloc(12);
    +      const from = openSync(join(ROOT, file), 'r');
    +      try {
    +        readSync(from, first, 0, 12, 0);
    +      } finally {
    +        closeSync(from);
    +      }
    +      const at = (start, word) => first.toString('latin1', start, start + word.length) === word;
    +      return (at(0, 'RIFF') && at(8, 'WAVE')) || at(0, 'OggS') || at(0, 'fLaC') || at(0, 'ID3') || (at(0, 'FORM') && (at(8, 'AIFF') || at(8, 'AIFC'))) || (at(4, 'ftyp') && at(8, 'M4A')) || (first[0] === 0xff && (first[1] & 0xe6) === 0xe2);
    +    };
    +    const lying = tree.filter((file) => statSync(join(ROOT, file), { throwIfNoEntry: false })?.isFile());
    +    expect(lying.length).toBeGreaterThan(0);
    +    expect(lying.filter(begins)).toEqual([]);
    +    expect(Math.max(...indexText.split('\n').map((line) => line.length))).toBeLessThan(400);

What the turn changes in what the case proves, plainly: the old case stood on a repo with NO index and failed by its
own first line once one was placed, by its own words to be turned on the lead's word. The new case stands on a repo
WITH an index. Every line of the old case below those six stands unchanged (the page opened, a second of ticks, no
address under audio/, nothing said but the silent-world line, once at the most).

## 6. Disk

Free at the end: disk 712 MB (floor 600), memory disk 995 MB. Nothing removed, nothing moved. The recipe build wrote
over out/work/wt-play/dist (the memory disk), which held the light gate's build of 2f62d0b37 and can be made again.
/dev/shm/cover-main-dist stands as before.
