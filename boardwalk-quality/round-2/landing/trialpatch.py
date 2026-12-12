# A trial of the work tree only, never committed: the boardwalk's hanging vines (lianas.glb) cast no shadow.
p = 'src/world/outside.ts'
s = open(p).read()
old = "      mesh.castShadow = true;\n"
new = "      mesh.castShadow = !(() => { for (let p: THREE.Object3D | null = mesh; p; p = p.parent) if (/lianas/.test(p.name)) return true; return false; })();\n"
assert s.count(old) == 1
open(p, 'w').write(s.replace(old, new))
