# usage: looknote.py <row> <noteKey> <text>   appends a sentence to one note of one row of config/look.json, in place
import sys,re,json
p='config/look.json'; raw=open(p).read()
row,key,text=sys.argv[1:4]; s=raw.index('"%s": {'%row, raw.index('"byName"'))
m=re.compile(r'"%s": ("(?:[^"\\]|\\.)*")'%key).search(raw,s)
assert m and m.start()-s<60000,key
old=json.loads(m.group(1)); new=json.dumps(old+' '+text, ensure_ascii=False)
raw=raw[:m.start(1)]+new+raw[m.end(1):]
json.loads(raw); open(p,'w').write(raw); print(row,key,'+',len(text))
