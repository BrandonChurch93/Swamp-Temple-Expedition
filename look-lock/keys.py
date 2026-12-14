# Lines of the keys of a pretty-printed JSON file (2 spaces a step): path -> line. Numbers only; reads, writes nothing.
import json, re, sys
def load(path):
    src = open(path).read().split('\n')
    data = json.loads('\n'.join(src))
    lines = {}
    stack = []
    for i, s in enumerate(src):
        m = re.match(r'^( *)"((?:[^"\\]|\\.)*)":', s)
        if not m: continue
        depth = len(m.group(1)) // 2 - 1
        stack = stack[:depth] + [m.group(2)]
        lines['.'.join(stack)] = i + 1
    return data, lines
def get(data, path):
    for k in path.split('.'): data = data[k]
    return data
if __name__ == '__main__':
    data, lines = load(sys.argv[1])
    for p in sys.argv[2:]:
        v = get(data, p)
        if isinstance(v, dict):
            for k, x in v.items():
                if re.search('Note$|^note$', k): continue
                s = json.dumps(x)
                print('%s.%s = %s (line %d)' % (p, k, s if len(s) < 150 else s[:150] + ' ...', lines[p + '.' + k]))
        else:
            print('%s = %s (line %d)' % (p, json.dumps(v)[:300], lines[p]))
