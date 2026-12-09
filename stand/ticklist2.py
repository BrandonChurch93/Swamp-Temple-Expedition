# A measure, paper only: every tracked text line outside out/ that names a tick with a number; split after 28,682 (n3404, point 4).
import subprocess,re,sys,collections
files=subprocess.run(['git','ls-files'],capture_output=True,text=True).stdout.split('\n')
pat=re.compile(r'(?i)\b(?:tick|ticks|frame|frames)\b[^0-9\n]{0,40}?(\d{1,2},\d{3}|\d{4,5})\b')
hi=collections.Counter(); lo=collections.Counter(); rows=[]
for f in files:
    if not f or f.startswith(('node_modules/','out/','planning/')) or not f.endswith(('.md','.json','.ts','.mjs','.js','.txt','.html','.py','.sh','.tsx')): continue
    try: L=open(f,encoding='utf-8',errors='replace').read().split('\n')
    except Exception: continue
    for i,l in enumerate(L,1):
        for m in pat.finditer(l):
            n=int(m.group(1).replace(',',''))
            if n>41200 or n<1000: continue
            if n>28682: hi[f]+=1; rows.append((f,i,n,l[max(0,m.start()-70):m.end()+90]))
            else: lo[f]+=1
print('FILES with ticks > 28682:'); 
for f,c in hi.most_common(): print(c,f,'(below:',lo[f],')')
print('FILES with only lower:',sum(1 for f in lo if f not in hi), 'lines', sum(lo[f] for f in lo if f not in hi))
open('out/work/perform/gates/ticklist-28682-rows.txt','w').write('\n'.join(f'{f}:{i}: {n}: {s}' for f,i,n,s in rows))
