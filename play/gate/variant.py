# Scratch edits for the lead's term 3 (n4126): applied only to the scratch copy under /dev/shm, never to a tree that lands.
import sys
root, name = sys.argv[1], sys.argv[2]
def sub(path, old, new, count=1):
    p = f'{root}/{path}'; s = open(p).read()
    assert s.count(old) == count, (path, old, s.count(old))
    open(p, 'w').write(s.replace(old, new))
DOOR_WAITS = '''      "id": "gate.round-stone-door",
      "name": "Round stone door",
      "method": "Hero things",
      "state": "stand-in",
      "madeOf": {
        "by": "stand-in",
        "files": [
          "public/models/gate/stone/round-stone-door.glb",
          "public/models/gate/stone/models.json",
          "src/scenes/gate/draw.ts",
          "src/scenes/gate/stone.ts",
          "src/scenes/standins.ts"
        ]
      }'''
DOOR_BUILT = '''      "id": "gate.round-stone-door",
      "name": "Round stone door",
      "method": "Hero things",
      "state": "built",
      "madeOf": {
        "by": "script",
        "files": [
          "public/models/gate/stone/round-stone-door.glb",
          "public/models/gate/stone/models.json",
          "src/scenes/gate/draw.ts",
          "src/scenes/gate/stone.ts"
        ],
        "script": {
          "branch": "agent/scenes-far-bake",
          "commit": "53966cce",
          "path": "pipeline/blender/gate/stone.py"
        }
      }'''
DOOR_WAITS_SCRIPT = DOOR_WAITS.replace('''          "src/scenes/standins.ts"
        ]''', '''          "src/scenes/standins.ts"
        ],
        "script": {
          "branch": "agent/scenes-far-bake",
          "commit": "53966cce",
          "path": "pipeline/blender/gate/stone.py"
        }''')
def none_waits():
    # No row of the gate waits: the door's row reads built by a script, and line 40 of gate.test.ts names no row (as the batch of the door's take will).
    sub('src/scenes/gate/parts.json', DOOR_WAITS, DOOR_BUILT)
    sub('src/scenes/gate/gate.test.ts', 'const wordWaits = new Set([part]);', 'const wordWaits = new Set<string>();')
def stone_broken():
    # The guarded check broken: the function that reads a row's word as a stand-in never says so.
    sub('src/scenes/gate/stone.ts', "list.parts.some((row) => row.id === part && row.state === 'stand-in');", "list.parts.some((row) => row.id === part && row.state === 'never');")
def gate_script():
    # The guarded check broken on a live row: the waiting door's row is given a script.
    sub('src/scenes/gate/parts.json', DOOR_WAITS, DOOR_WAITS_SCRIPT)
def gate_broken():
    # The guarded check broken in the test's own function: it no longer sees a script on a waiting row.
    sub('src/scenes/gate/gate.test.ts', "      ...(row.madeOf.script !== undefined ? [`${row.id} is given a script`] : []),\n", "")
{'as-stands': lambda: None,
 'none-waits': none_waits,
 'stands-stone-broken': stone_broken,
 'stands-gate-script': gate_script,
 'none-stone-broken': lambda: (none_waits(), stone_broken()),
 'none-gate-broken': lambda: (none_waits(), gate_broken()),
 'old-none-waits': none_waits}[name]()
