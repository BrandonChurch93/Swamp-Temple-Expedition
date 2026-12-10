#!/usr/bin/env python3
# Scratch of tools_builder (paper on the hash term): the rows of the register at a commit by state and by how each is made, and how many
# carry `planned`. Reads by git show. Usage: python3 by-count.py <commit>
import json, subprocess, sys, os, collections
os.environ['GIT_NO_LAZY_FETCH'] = '1'
reg = json.loads(subprocess.run(['git', 'show', f'{sys.argv[1]}:parts/PARTS.json'], capture_output=True, text=True).stdout)
rows = [r for b in reg['units'].values() for r in b['parts']]
c = collections.Counter((r['state'], r['madeOf']['by'], 'ended' if r.get('mark') == 'ended' else '') for r in rows)
print(f'# {len(rows)} rows at {sys.argv[1][:9]} (tool: by-count.py)')
for (s, by, e), v in sorted(c.items()): print(f'  {v} rows: state {s}, made by {by}{", mark ended" if e else ""}')
print(f'  rows that carry `planned`: {sum(1 for r in rows if r["madeOf"].get("planned"))}')
