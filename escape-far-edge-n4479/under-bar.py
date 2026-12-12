# Note n4479, points 1 and 2: which rows of the still the torrents' made file covers, by its cast through the still's
# camera (a mask in memory; nothing is laid on a picture), beside the still's own mean colour of the same rows.
import sys, numpy as np
src = open('out/work/escape-edge/cast.py').read().split("BOX = {")[0].replace("J = json.load(open(sys.argv[1]))", "J = json.load(open('out/work/escape-boil/main-fb5b11846.escape.test.preview.json'))")
exec(src)
still = np.asarray(Image.open('out/work/escape-boil/main-fb5b11846.escape.test.preview.png').convert('RGB')).astype(float)
(name, pos, tri, mat), = load(sys.argv[1])
low = (pos[tri][:, :, 1].max(1) < 0.7)
m_all = mask(pos, tri); m_low = mask(pos, tri[low])
far = pos[tri][:, :, 2].min(1) < -20.0
print('the file: z %.2f..%.2f; triangles that reach past z -20.0: %d, their heights y %.2f..%.2f, x %.2f..%.2f' % (pos[:, 2].min(), pos[:, 2].max(), far.sum(), pos[tri[far]][:, :, 1].min(), pos[tri[far]][:, :, 1].max(), pos[tri[far]][:, :, 0].min(), pos[tri[far]][:, :, 0].max()))
for label, c0, c1 in (('left end, cols 60..330', 60, 331), ('centre, cols 585..732', 585, 733), ('right end, cols 1000..1250', 1000, 1251)):
    print(label)
    for r0, r1 in ((495, 504), (505, 513), (514, 521), (522, 528), (529, 531), (532, 535), (536, 545), (546, 560)):
        a = m_all[r0:r1 + 1, c0:c1]; l = m_low[r0:r1 + 1, c0:c1]; px = still[r0:r1 + 1, c0:c1]
        inl = px[l].mean(0) if l.any() else None; out = px[~a].mean(0) if (~a).any() else None
        print('  rows %d..%d: the file covers %3.0f%% (its parts under 0.7 m: %3.0f%%); colour where its low parts lie %s, where the file is not %s' % (r0, r1, 100 * a.mean(), 100 * l.mean(), np.round(inl).astype(int) if inl is not None else '-', np.round(out).astype(int) if out is not None else '-'))
