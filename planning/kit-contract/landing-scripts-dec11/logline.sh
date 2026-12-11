#!/bin/bash
python3 - "$1" <<'PY'
import sys,subprocess,re,os
t=subprocess.check_output(['date','+%b %-d, %Y, %-I:%M %p MT'],env=dict(os.environ,TZ='America/Denver')).decode().strip()
p='kit/PROGRESS.md'; L=open(p,encoding='utf-8').read().split('\n')
s=max(i for i,l in enumerate(L) if l.startswith('## Session log'))
e=next((i for i in range(s+1,len(L)) if L[i].startswith('## ')),len(L))
last=max(i for i in range(s,e) if re.match(r'- [A-Z][a-z]{2} \d+, 2026, ',L[i]))
line='- %s: %s'%(t,sys.argv[1]); L.insert(last+1,line); open(p,'w',encoding='utf-8').write('\n'.join(L))
print(len(sys.argv[1].split()),'words;',line[:70])
PY
