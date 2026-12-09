"""Scratch (n3336): the bed's own pixels in the ids view and the flagged pixels in the stand-ins view, counted by code
from the two PNGs; no picture is opened. The part's id is given; its colour is the page's colour of a name
(src/core/standins.ts, colourOfName: FNV-1a, 0.25 + 0.75 * byte / 255 a channel), found in the file as its 8 bit value.
The mark of a stand-in is read from the same file (MARK_STANDIN); a pixel is flagged where its colour is that mark
times one share of light (each channel within 1.5 of 8 bit), the share over 0."""
import sys, re, json, hashlib, numpy as np
from PIL import Image
M = "/home/user/workspace/Swamp-Temple-Expedition/"
part, ids, std = sys.argv[1], sys.argv[2], sys.argv[3]
src = open(M + "src/core/standins.ts").read()
mark = [float(x) for x in re.search(r"const MARK_STANDIN: Vec3 = \[([^\]]+)\]", src).group(1).split(",")]
dim = float(re.search(r"const DIM = ([0-9.]+);", src).group(1))
def colour(name):
    h = 0x811c9dc5
    for ch in name: h ^= ord(ch); h = (h * 0x01000193) & 0xffffffff
    return tuple(round(255 * (0.25 + 0.75 * ((h >> s) & 0xff) / 255)) for s in (0, 8, 16))
own = colour(part)
a = np.array(Image.open(ids).convert("RGB")).astype(int); s = np.array(Image.open(std).convert("RGB")).astype(int)
bed = (a == own).all(-1)
share = s[..., 0] / (255.0 * mark[0]); flagged = (share > 0) & (np.abs(s[..., 1] - 255 * mark[1] * share) <= 1.5) & (np.abs(s[..., 2] - 255 * mark[2] * share) <= 1.5) & ~((s[..., 0] == s[..., 1]) & (s[..., 1] == s[..., 2]))
grey = (np.abs(s - 255 * dim) <= 0.5).all(-1); black = (s == 0).all(-1)
rows = np.where(bed.any(1))[0]; cols = np.where(bed.any(0))[0]
c, n = np.unique(s.reshape(-1, 3), axis=0, return_counts=True)
out = {"part": part, "colourOfName8bit": own, "size": [a.shape[1], a.shape[0]], "pixels": int(a.shape[0] * a.shape[1]),
       "bedPxInIds": int(bed.sum()), "bedRows": [int(rows.min()), int(rows.max())] if len(rows) else None, "bedColumns": [int(cols.min()), int(cols.max())] if len(cols) else None,
       "flaggedPxInStandins": int(flagged.sum()), "flaggedAmongBedPx": int((flagged & bed).sum()), "builtGreyPxInStandins": int(grey.sum()), "greyAmongBedPx": int((grey & bed).sum()),
       "blackPxInStandins": int(black.sum()), "otherPxInStandins": int((~flagged & ~grey & ~black).sum()), "standinsColours": [[[int(x) for x in ci], int(ni)] for ci, ni in zip(c, n)][:8],
       "idsDistinctColours": int(len(np.unique(a.reshape(-1, 3), axis=0))),
       "sha256": {f.split("/")[-1]: hashlib.sha256(open(f, "rb").read()).hexdigest() for f in (std, ids, std[:-3] + "json", ids[:-3] + "json")}}
print(json.dumps(out, indent=1))
