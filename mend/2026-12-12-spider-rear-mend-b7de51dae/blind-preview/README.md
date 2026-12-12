# The spider's two judged views at preview, for a blind reading (n4683)

tools_builder, 4:38 PM MT, Dec 12, 2026. MEASURED unless marked. Nothing is drawn on any picture.

- Four pictures, JPEG at quality 92 made from the pixels alone: spider.test-a.jpg, spider.test-b.jpg,
  spider.walker-a.jpg, spider.walker-b.jpg. Of each view one is drawn on main 8f77a8ff6 and one on the mend b7de51dae,
  each from dist/ built from that head. Which letter is which is not told here: the key is with the deputy alone,
  and the letter of main is not the same in the two views.
- Each: node tools/still.mjs --scene world --view <view> --tier preview --width 1280 --height 720: the view's own
  state (preset roots.rears, tick 60) and the config's seed (1936), as every record says (ofState true).
- Pixels differing, main against the mend, as the counter prints them (raw/pixels-preview.txt, n4683-pixels.py):
  spider.test: 40873 of 921600 (4.435%), the largest step in a channel 124 of 255, from x 339 to 985, y 298 to 572.
  spider.walker: 78616 of 921600 (8.530%), the largest step 144 of 255, from x 219 to 1108, y 388 to 719.
- The approved picture config/showcase.json names beside each view: spider.test: "beside": "S08", the file
  references/approved/Swamp Temple Expedition - SR1 08 Spider - 2720x1530.png; spider.walker: "beside": "none".
- Is the spider reared at the views' tick, from the scene by code: YES on main and YES on the mend.
  tests/creatures/spider-rear.test.ts makes the world at the view's own state and seed, steps it to the view's tick and
  holds, at its line 77, that the spider's action is 'rear'; run alone on each head it ended rc 0, 3 of 3
  (raw/3-spider-rear-main.txt, raw/3-spider-rear-mend.txt). Its printed line: at tick 60 the feet stand 0.494 of the
  frame apart on main and 0.452 on the mend; the pitch (35 deg) and the face are the same on both.
  spider.walker names the same state and the same tick as spider.test (config, views.spider.walker.state).
- How drawn, told plainly: the two stills of each head were first drawn side by side, with spider-rear.test beside
  them (main's from 4:23 PM, the mend's from 4:29 PM), before the lead's rule "one draw job at a time" reached the
  builder at 4:31 PM. The mend's two were then drawn again, each alone: the pixel sums are the same as those of the
  side-by-side pair in both views (records/mend against records/mend-one-at-a-time). The mend's JPEG files are made
  from the stills drawn alone; main's from the side-by-side pair, not drawn again.
- Disk: free 974 MB before main's build, least 809 MB; 971 MB before the mend's, least 807 MB; floors 700 and 2,200.
