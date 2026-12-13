# set-rule.py '<match of a rule of stone.faces>' '<json: keys of the rule>' '<json: keys of the rule's "of">'
# In the bake worktree (cwd): rewrites single values of one rule of pipeline/blender/heart/stone-shapes.json in place, by text, so that
# every other character of the file stays. A key the rule holds is replaced where it stands; a new key is set in right after "match" (rule)
# or right after the opening of "of". Checks afterwards, by reading the file as JSON, that only the named keys of that rule differ.
import json, re, sys
G = 'pipeline/blender/heart/stone-shapes.json'; raw = open(G, encoding='utf8').read(); before = json.loads(raw)
match, rule, of = sys.argv[1], json.loads(sys.argv[2]), json.loads(sys.argv[3])
a = raw.index('"match": ' + json.dumps(match)); nxt = raw.find('"match": ', a + 10); b = nxt if nxt > 0 else len(raw); span = raw[a:b]
VAL = r'(?:-?[0-9.eE+-]+|true|false|null|"(?:[^"\\]|\\.)*"|\[(?:[^\[\]]|\[[^\[\]]*\])*\])'
def put(text, key, val, anchor):
    pat = re.compile(r'"' + re.escape(key) + r'":\s*' + VAL); hits = pat.findall(text)
    if hits: assert len(hits) == 1, (key, hits); return pat.sub(lambda m: '"%s": %s' % (key, json.dumps(val)), text)
    i = text.index(anchor) + len(anchor); return text[:i] + ' "%s": %s,' % (key, json.dumps(val)) + text[i:]
o = span.index('"of": {'); head, tail = span[:o], span[o:]
for k, v in rule.items(): head = put(head, k, v, '"match": ' + json.dumps(match) + ',')
for k, v in of.items(): tail = put(tail, k, v, '"of": {')
open(G, 'w', encoding='utf8').write(raw[:a] + head + tail + raw[b:]); after = json.load(open(G, encoding='utf8'))
ra = [r for r in after['stone']['faces'] if r['match'] == match][0]; rb = [r for r in before['stone']['faces'] if r['match'] == match][0]
for k, v in rule.items(): assert ra[k] == v; rb[k] = v
for k, v in of.items(): assert ra['of'][k] == v; rb['of'][k] = v
assert after == before, 'something else moved'; print('set', match, rule, of)
