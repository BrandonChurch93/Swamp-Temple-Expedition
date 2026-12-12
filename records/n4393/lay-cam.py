# n4393, NOT RUN before the deputy's word. Lays the perform builder's scratch view entry and camera line, unchanged
# (read from his saved mail of 6:21 PM, Dec 8), into the scratch tree out/work/wt-far2; never committed.
# After it: git -C out/work/wt-far2 diff -- config/showcase.json src/build/view-cameras.ts > out/work/n4393/scratch-<name>.patch
# Taken out again by: git -C out/work/wt-far2 apply -R out/work/n4393/scratch-<name>.patch
# The build then runs with SCRATCH_CAM read from out/work/n4393/scratch-cam.txt. Nothing is drawn on a picture.
import html, re
R = '/home/user/workspace/ste/out/work/'
m = html.unescape(open(R + 'MAIL-perform-nonum-1821MT.md').read()).split('\n')
ent = [l for l in m if l.startswith('"heart.idol": {')]; ln = [l for l in m if l.startswith('{ const sc = ')]
cam = [re.search(r"^SCRATCH_CAM='([^']+)' npm run build$", l) for l in m]; cam = [c.group(1) for c in cam if c]
assert len(ent) == 1 and len(ln) == 1 and len(cam) == 1 and ent[0].endswith('},')
p = R + 'wt-far2/config/showcase.json'; t = open(p).read(); a = '    "heart.test": {\n'; assert t.count(a) == 1 and '"heart.idol"' not in t
open(p, 'w').write(t.replace(a, '    ' + ent[0] + '\n' + a))
p = R + 'wt-far2/src/build/view-cameras.ts'; t = open(p).read(); a = '    const { p, look_at: lookAt, vfov_deg: vfovDeg } = camera;\n'; assert t.count(a) == 1
open(p, 'w').write(t.replace(a, '    let { p, look_at: lookAt, vfov_deg: vfovDeg } = camera;\n    ' + ln[0] + '\n'))
open(R + 'n4393/scratch-cam.txt', 'w').write(cam[0]); print('laid, unchanged;', cam[0])
