"""Writes every record of the table of the made models (public/models/causeway/models.json) back out as the record
file the bake wrote, one a file, so that join_records.py can join them again. With --film <record> the film tier's
record of the sample head is that file instead of the table's. Prints the list of record files."""
import json, os, sys
table = json.load(open('public/models/causeway/models.json'))
out = 'out/work/near/play/f/records'
os.makedirs(out, exist_ok=True)
film = sys.argv[sys.argv.index('--film') + 1] if '--film' in sys.argv else None
paths = []
order = list(table['mapsByFile'].keys())
seen = set()
def put(r, tag):
    key = json.dumps(r, sort_keys=True)
    if key in seen:
        return
    seen.add(key)
    p = os.path.join(out, '%03d-%s.json' % (len(paths), tag))
    json.dump(r, open(p, 'w'))
    paths.append(p)
for t, r in table['tiers'].items():
    if t == 'film' and film:
        paths.append(film)
    else:
        put(r, 'sample-' + t)
for group in ('others', 'fallen', 'fallenBefore', 'plinths', 'stones'):
    for name, made in table.get(group, {}).items():
        own = [r for t, r in made['tiers'].items() if r['tier'] == t]  # a tier filled from the next lighter one is that one's record again
        own.sort(key=lambda r: order.index(os.path.basename(r['file'])) if os.path.basename(r['file']) in order else len(order))  # in the order the table's own list of sheets has them
        for r in own:
            put(r, group + '-' + r['tier'])
for name, r in table.get('fallenBeforeMounds', {}).items():
    put(r, 'mound')
for name, r in table.get('beds', {}).items():
    put(r, 'bed')
print(' '.join(paths))
