# usage: lookrow.py <row> key=json ...   edits the numbers of one row of config/look.json in place (a trial; git checkout takes it back)
import sys,re,json
p='config/look.json'; raw=open(p).read()
row=sys.argv[1]; s=raw.index('"%s": {'%row, raw.index('"byName"'))
for kv in sys.argv[2:]:
    k,v=kv.split('=',1); v=json.loads(v)
    m=re.compile(r'"%s": (\[[^\]]*\]|[-0-9.eE]+)'%k).search(raw,s)
    assert m and m.start()-s<60000,(k)
    old=m.group(1)
    if isinstance(v,list):
        ind=re.search(r'\[\n( *)',old).group(1); new='[\n'+',\n'.join(ind+json.dumps(x) for x in v)+'\n'+ind[:-2]+']'
    else: new=json.dumps(v)
    raw=raw[:m.start(1)]+new+raw[m.end(1):]
    print(k, ' '.join(old.split()), '->', ' '.join(new.split()))
json.loads(raw); open(p,'w').write(raw)
