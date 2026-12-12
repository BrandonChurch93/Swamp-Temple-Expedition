# n4658: the cut's two open differences, measured on the joined tree

Reading only, by the lead's yes of 3:32 PM MT, Dec 12, 2026 (n4658, n4663). No landed file is changed; nothing of
the heart is drawn. Run in my own tree (no new tree: the work disk had 648 MB free).

## The tree

`git checkout --detach b7de51daef72358b6b54e184644e9bf720306aaf`, `git merge --no-commit c82a2f2f2a27670fe9b0c5b6906153f4f1ac745a`
(rc 0, "Automatic merge went well; stopped before committing as requested"), `node tools/parts.mjs` (rc 0),
`git add parts/PARTS.json`, `git write-tree`:

    1e25a939e18e95e535ac288b38330bcc65b0d716

THE SAME as the tree tools measured. No commit of the merge, no push of it; `git merge --abort` rc 0.

## The probes and what they wrote

`zz-scratch-n4563` (ticks and events) and `zz-scratch-n4572` (light and swing), each once on the joined tree and
once on b7de51dae alone. Kept for the next time on `agent/walk-probe-heart-cut`
14ed436d1303591dc36f9fe872add6c04e8a9a54 (`tests/walk/probes/heart-cut/`, with the line to run them).

- Joined tree: take of 41,394 ticks. Its three files are THE SAME, byte for byte (`cmp`), as those of the heart cut
  c82a2f2f2 written under n4563 and n4572.
- The mend alone (b7de51dae): take of 41,158 ticks. Its three files are THE SAME, byte for byte, as those of main
  1b9ffa497 written under n4563 and n4572.

So the mend's one row moves nothing that these probes read, on either side. MEASURED.

## 1. The other hand's place where the lantern first counts as held up

The mend alone, ticks 32,755 and 32,756 (raw lines):

    32755 heart.freed touch=- feet=-0.100,-1.000,-46.000 headY=0.566 yaw=0.93 lightHand=other up=0 lightAt=-0.336,-0.072,-46.138 heldGap=0.1934 upMeets=- lit=-0.336,-0.072,-46.138 lanternPlace=? swings=1 tipMps=3.460 swingGap=0.3699 swingMeets=0 handOther=-0.336,0.103,-46.138 handMain=0.114,0.309,-46.297
    32756 heart.freed touch=hands.light feet=-0.100,-1.000,-46.000 headY=0.552 yaw=0.93 lightHand=other up=1 lightAt=-0.337,-0.063,-46.149 heldGap=0.1999 upMeets=1 lit=-0.337,-0.063,-46.149 lanternPlace=? swings=1 tipMps=2.806 swingGap=0.3655 swingMeets=0 handOther=-0.337,0.112,-46.149 handMain=0.114,0.296,-46.297

The joined tree, ticks 32,954 and 32,955 (raw lines):

    32954 heart.freed touch=- feet=-0.100,-1.000,-46.000 headY=0.563 yaw=0.93 lightHand=other up=0 lightAt=-0.336,-0.072,-46.154 heldGap=0.2016 upMeets=- lit=-0.336,-0.072,-46.154 lanternPlace=? swings=1 tipMps=3.288 swingGap=0.3821 swingMeets=0 handOther=-0.336,0.103,-46.154 handMain=0.119,0.296,-46.307
    32955 heart.freed touch=- feet=-0.100,-1.000,-46.000 headY=0.549 yaw=0.93 lightHand=other up=1 lightAt=-0.337,-0.063,-46.166 heldGap=0.2089 upMeets=0 lit=-0.337,-0.063,-46.166 lanternPlace=? swings=1 tipMps=2.676 swingGap=0.3776 swingMeets=0 handOther=-0.337,0.112,-46.166 handMain=0.119,0.283,-46.307

- The mend alone, 32,756: the other hand at -0.337, 0.112, -46.149; the lantern at -0.337, -0.063, -46.149; its
  shape 0.1999 m from the body's middle, half the body's width 0.2: it meets the body (`upMeets=1`), touch
  `hands.light`.
- The joined tree, 32,955: the other hand at -0.337, 0.112, -46.166; the lantern at -0.337, -0.063, -46.166; its
  shape 0.2089 m from the body's middle: it does not meet the body (`upMeets=0`), no touch.
- The 17 mm: -46.149 against -46.166 along z; 9.0 mm in the distance of the shape from the body's middle.
  THE SAME as n4572.
- Why the hand is 17 mm further: NOT READ (the hands').

## 2. The touches after tick 32,500

The mend alone: `hands.swing` 12, `hands.light` 1. Raw lines of the events file:

    32756 touch {"kind":"touch","system":"hands","shape":"hands.light"}
    33347 touch {"kind":"touch","system":"hands","shape":"hands.swing"}
    33348 touch {"kind":"touch","system":"hands","shape":"hands.swing"}
    33349 touch {"kind":"touch","system":"hands","shape":"hands.swing"}
    33640 touch {"kind":"touch","system":"hands","shape":"hands.swing"}
    33641 touch {"kind":"touch","system":"hands","shape":"hands.swing"}
    33642 touch {"kind":"touch","system":"hands","shape":"hands.swing"}
    33856 touch {"kind":"touch","system":"hands","shape":"hands.swing"}
    33857 touch {"kind":"touch","system":"hands","shape":"hands.swing"}
    33858 touch {"kind":"touch","system":"hands","shape":"hands.swing"}
    33887 touch {"kind":"touch","system":"hands","shape":"hands.swing"}
    33922 touch {"kind":"touch","system":"hands","shape":"hands.swing"}
    33923 touch {"kind":"touch","system":"hands","shape":"hands.swing"}

The joined tree: `hands.swing` 13, `hands.light` 0. Raw lines of the events file:

    33609 touch {"kind":"touch","system":"hands","shape":"hands.swing"}
    33610 touch {"kind":"touch","system":"hands","shape":"hands.swing"}
    33611 touch {"kind":"touch","system":"hands","shape":"hands.swing"}
    33831 touch {"kind":"touch","system":"hands","shape":"hands.swing"}
    33832 touch {"kind":"touch","system":"hands","shape":"hands.swing"}
    33833 touch {"kind":"touch","system":"hands","shape":"hands.swing"}
    33834 touch {"kind":"touch","system":"hands","shape":"hands.swing"}
    33873 touch {"kind":"touch","system":"hands","shape":"hands.swing"}
    33917 touch {"kind":"touch","system":"hands","shape":"hands.swing"}
    33918 touch {"kind":"touch","system":"hands","shape":"hands.swing"}
    34098 touch {"kind":"touch","system":"hands","shape":"hands.swing"}
    34099 touch {"kind":"touch","system":"hands","shape":"hands.swing"}
    34100 touch {"kind":"touch","system":"hands","shape":"hands.swing"}

THE SAME as n4563 and n4572, ticks and counts.

## What was written

Six files of the probes under `/tmp/coarse/n4658-*` (19.9 MB by du), the merge's and the parts tool's lines
(`/tmp/coarse/n4658-merge.txt`, `/tmp/coarse/n4658-parts.txt`), four copies of the probes moved out of the tree
(`/tmp/coarse/hold*-zz-*`), the three files of the probe commit. Work disk 648 MB before, 626 MB after (22 MB by df: the files above, the fetched commits and the test runner's own writing). Nothing
removed. My tree is at c82a2f2f2 again, `git status`: "nothing to commit, working tree clean".
