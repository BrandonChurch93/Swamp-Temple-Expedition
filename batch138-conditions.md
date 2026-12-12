# Batch 138: the lead's three conditions on the turn of the page case

Engine, 7:47 PM MT, Dec 11. The deputy's note n4249. Branch agent/core-sound-index-turn, head
92502091d6360eb82eb57a586ae911159be64985 (966f09e80, then main 592a510f8 merged in as 6ee1c409b, then one commit
of one test file). Nothing marked built or complete.

## 1. A tree with no index is still tested silent: the cases, by name

Held before today, at the loader's parts and at the build (all quick files):

- tests/core/cue-sound.test.ts, "a sound at a cue > a world with no index is silent: nothing to play at any cue,
  and no fault": the reader given no index (undefined, null) makes a silent world; no slice at any cue.
- src/build/sound-packs.test.ts, "a repo with no index builds silent, though packs stand in the private folder: no
  pack ships that no index names": nothing is copied under the site's audio/.
- src/core/config.test.ts, "a build with no sound packs is a silent world": such a build calls its world silent
  (silentWorld true), and the loader's first line returns on that.

None of the three held, as one thing, that the page with no index asks for no address under audio/ and plays
nothing: the wiring in src/main.ts stood untested. ADDED (additions only, src/main.ts not touched):

- tests/core/cue-sound.test.ts, "the loader of the page in a tree with no index > finds nothing where no index lies
  and makes a silent world of it: whatever happens, no address under audio/ is asked for and nothing is played; the
  same loader with an index asks for a pack once and plays its slices".

What it proves, MEASURED: (a) where no file lies at the place asked, the build's own asking (import.meta.glob,
eager) hands nothing, and the same asking finds a file that does lie; (b) the six lines of the loader in
src/main.ts stand once each and in order, the page's first script has one voice and no fetch, AudioContext or
audio element of its own; (c) with no index the loader gives the walk nothing to tell; (d) with the voice wired
all the same and every cue of sound/cues.json happening twice among other events: fetch called 0 times,
AudioContext made 0 times, nothing played, nothing said; (e) the same loader with an index asks once, for
audio/pack-01.flac, and plays three slices: so the counting counts.

What it does not prove: it opens no page. The lines of src/main.ts are held as text and run as a copy in the
case; a change to those lines turns the case red and asks for a reading.

Quick file, whole: 8 cases passed, 1.19 s (the case itself under 25 ms). tsc RC 0.
Raw log: red-green/batch138-conditions/S-silent-tree-92502091d.txt.

## 2. The planted fault: the page case red once, then green

On the working tree of the branch at 92502091d, never committed, never pushed. Planted: in audio/packs.json the
takeSha256 of the placed sound A07.1 with its first digit changed (7 to 0): a placed sound whose hash is not the
allow list's. Command: env PAGE_PART=world.sound npx vitest run tests/core/page.test.mjs.

RED, RC 1, 1 failed, 63.21 s. The red lines, word for word:

    AssertionError: A07.1: its row and its hash, as the index says them: expected [ 11, ...(1) ] to deeply equal [ 11, ...(1) ]
    - Expected
    + Received
      [
        11,
    -   "746c67491d77fa52168f4ae48dcbe15bacc442e6a5fb6ea062027da70fc5018e",
    +   "046c67491d77fa52168f4ae48dcbe15bacc442e6a5fb6ea062027da70fc5018e",
      ]
     tests/core/page.test.mjs:4871:106

(The log's own three dots are one character; typed here as three.)

GREEN after the fault was taken out (the file put back from its copy, sha256
bf4f419720c536f38bca002eda169c3b0fd55aaeb45cbefc047a75d110c45246, tree equal to the head): RC 0, 1 passed, 60.25 s.
Raw log, both runs: red-green/batch138-conditions/S-planted-fault-92502091d.txt.

## 3. The index, read by code

audio/packs.json at this head: 21,850 bytes, 813 lines, longest line 127 characters, ASCII only, 456 strings.
Every key: sampleRate; placing (status, repo, head, allowList, allowListSha256); packs (file, channels, frames,
bytes, sha256); sounds, 56 (id, cue, type, start, length, seconds, row, takeSha256, status, fix); silent, 1 (take,
cue, row, why); silentCues, 110. The longest strings are the 64-digit sums and one why of 112 characters. No
string holds an address (no "://", no "www."), a question mark, an ampersand, the at sign, or the words token,
secret, key=, Bearer, base64 or data:. No audio. The one path in it is audio/ALLOW-LIST.csv; the one repo name
Swamp-Temple-Expedition-Sound with its head. I read it as the deputy does.
