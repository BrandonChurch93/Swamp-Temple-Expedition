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
