# A frame's record tells the stand-in parts of its own list: the engine's answer to tools' paper

Written 11:32 PM MT, Dec 9, by the engine, on n3695; half of the one page of the lead's point (c). No code, nothing built.
Tools' paper: agent/tools-report 4945c7209661bdd927bc134538dbedd6c8c87dd4, standins/frame-list-paper.txt, read whole
by git. Line numbers are of agent/core-record-list f1c4ee7193102b4aabf0fd3e45d075690ec84964.

1. Can the page write it as proposed? YES but for one thing, the sum's place.
   - listOfDraw (src/capture/record-list.ts) and drawAt are synchronous. A page's sha256 is not: crypto.subtle.digest
     is a promise, and it is absent where the page is not served from a safe address (src/capture/interface.ts 124 to
     126: sha256Hex gives null there). So the object cannot be written "by listOfDraw for kind frame". It is written
     by a function of its own in record-list.ts, awaited in frame() after drawAt (frame() is asynchronous already,
     interface.ts 865 to 873). Where the page has no sum, sha256 is null and the tool takes nothing: said, not guessed.
   - Does the page hold the opening list at a frame's draw? NO, not today (MEASURED by reading): info() asks the
     drawer live (interface.ts 752, 753: showWorld(), then standInParts()), so it answers with the list of the state
     the run stands at when asked. The page would keep one copy of standInParts() from its first show.
2. The key: standInsOfDraw, as tools proposes; its own listOf 'draw' inside it. Confirmed.
3. Time and bytes for each frame, MEASURED in node as the first cost was (the page's own seam on the head's sources,
   the drawer of stand-ins, 7 rounds of 2,000 calls, the median; the sum by crypto.subtle; nothing drawn). Tool and
   output on this branch: record-list/frame-sum.scratch.test.ts.txt, frame-sum.json, run-sum.txt.
   - the frame's list equals the opening's (preset start, tick 0; 23 stand-in parts): 0.049 ms, 138 bytes.
   - escape.test's state (preset escape, tick 900; 25 stand-in parts, 2 joined): 0.058 ms, 288 bytes.
   - 400 stand-in parts, none at the opening (over the cap, joined and left null): 0.38 ms, 144 bytes.
   UNKNOWN: the same in a page. Tools read 15 stand-in parts at the start on main; this head reads 23 (far's flags).
4. Existing expects of mine that would change value: NONE, if it is laid as in 1 (listOfDraw is not touched, so
   tests/core/record-list.test.ts 94 stands, and so does tools' tests/tools/record-list.test.mjs 27, which reads my
   line as text). tests/core/page.test.mjs 2301 to 2303 stand. Laid inside listOfDraw as proposed, 94 alone would.
5. What I would change in the form:
   - joined holds every row of this draw that is not equal to the opening's row of that part: a part that stands in
     at both with another count of pieces is in neither joined nor left as proposed, and the sum would never agree.
   - the sum's text is fixed once, the same in both places: JSON of the rows sorted by part, each {part, unit, pieces}
     in that key order, no spaces. The bytes of the cap: the UTF-8 length of the object's JSON, no spaces.
   - the page's kept opening list and the list the tool asked as the page opened are two copies. They are equal
     while the tool asks before any take is loaded; if not, the sum does not agree and the tool takes nothing.
   - New tests of mine, red before and green after, in node: the three of tools' section 6, the case of a changed
     count, and a page with no sum. One page-test line for a frame's object: text, NOT RUN here.
