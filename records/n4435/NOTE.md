# Note n4435, points 3 and 5 (Dec 12, 3:07 AM MT, from the clock)

## Point 3: the same head baked twice (MEASURED)

- Head of `agent/hands-bake`: `de1ae9207614c2b965ee7bb43cf63db5aa62f73c`, its tree clean both times.
- Takes `k171t` (Dec 12, the tube's) and `k172t` (this turn, 12 s, 8 MB on the memory disk): all 11 files under `model/` have the same sha256 in both. Yes: the same head gives the same files.
- First 16 of each sha256, the same in both takes:

```
b8dff74c1a3973c1 lantern-tin.colour.png
839e54a5690e538b lantern.glb
b60b3890e0700554 machete-steel.colour.png
65be597fb2b34bb8 machete.glb
ce17f913d64ca49a rusted-tin.colour.png
6891127f197be2fb sheath-leather.colour.png
5f1ef6816265cb20 sheath.glb
f036ada5ee9a514d tool-brass.colour.png
5807d4a6b61d7196 tool-copper.colour.png
d8d43d3fafa17b31 tool-grip-wood.colour.png
fbf579c0e7c96953 tools.nodes.json
```

- `lantern.glb` of these takes (839e54a5690e538b) is not the served one (6b7f4a14b7cef4c4, take k169t, on b7f7b40b2): 2 bytes differ, one number among the 47,431 tangents. The take k170t, another tube layer on the same count of layers, gave 839e54a5690e538b too. So the difference comes with the added layer, not with chance. UNKNOWN: why a layer of the sheet moves one tangent number.
- The served `lantern.glb` stays as on b7f7b40b2 (the deputy's yes).
- Tracked files the tube's commit `5e23ab77dbda9a730b665d888d28244b8523e840` changes, six: `public/models/hands/lantern-tin.colour.png`, `public/models/hands/models.json`, `src/hands/model.json`, `src/hands/parts.json`, `src/hands/REPORT.md`, `parts/PARTS.json`.

## Point 5: the hood and the cap beside T-B (MEASURED, no bake, no draw)

Read by code from the phone's preview still of the tube's take (`out/work/hands/n4425/trial-k171t.png` on my machine; the pair is `records/n4425/tube.pair-phone.png`) and from T-B, the same cuts as before.

| part | ours, mean of 255 | T-B, mean of 255 | ours / T-B (red) |
|---|---|---|---|
| hood | 57, 54, 53 | 94, 91, 87 | 0.61 |
| tube | 62, 52, 51 | 86, 75, 67 | 0.72 |
| cap | 58, 57, 54 | 76, 75, 78 | 0.76 |
| tank | 60, 54, 51 | 78, 74, 68 | 0.77 |

- The hood's light, 10th / 50th / 90th of a hundred: ours 36 / 53 / 73, T-B 61 / 87 / 123.
- The hood's rust: points with red over blue by more than 12 of 255: ours 0.136, T-B 0.158; by more than 25: 0.012 and 0.019. By the hue measure used before (orange share): 0.129 and 0.055. The two measures do not agree on which has more; neither shows a fault of the wear.
- The cap: orange share 0.278 against 0; red over blue by more than 12: 0.3 against 0. But T-B's cut of the cap spans 9 / 70 / 183 of 255, so it holds more than the cap (the ring or the dark behind it): the cap's figure is weak.
- So the largest gap I measure on the lantern is not the wear: the tin stands dark in the frame, the hood most (0.61 of T-B's light, and half its spread). Whether that is the sheet's (mine) or the light's and the tint's (look's rows) is not settled by these numbers: by the notes in `tools.json` (k144, k148) the hood's drum stood at 84, 80, 72 beside T-B's 92, 91, 88 in the view held at the height of the eyes, on the same sheet colours.
- UNKNOWN this turn: the skin and the fingers were not measured again.
- No mend was made: a mend of the wear would not close this gap. I wait for the deputy's word.
