# Scratch, never committed: (b) on the batch's base. Compares the base with the hands' head merged in (a scratch tree) against the base itself,
# line by line; both make the same whole take. Writes the differing lines raw. Nothing is drawn.
import hashlib, subprocess, os
W='/home/user/workspace/Swamp-Temple-Expedition/out/work/hands/'
R='/home/user/workspace/Swamp-Temple-Expedition'
def sha(p): return hashlib.sha256(open(p,'rb').read()).hexdigest()
def lines(p): return open(p).read().split('\n')
head=subprocess.check_output(['git','-C',R,'rev-parse','HEAD']).decode().strip()
base=subprocess.check_output(['git','-C',R,'rev-parse','origin/lead/batch16']).decode().strip()
tree=open('/tmp/next/merged-tree.txt').read().strip()
def diff(a,b,out,tool,what):
    la,lb=lines(W+a),lines(W+b)
    rows=[]
    for i in range(max(len(la),len(lb))):
        x=la[i] if i<len(la) else ''
        y=lb[i] if i<len(lb) else ''
        if x!=y: rows.append((i+1,x,y))
    o=['# '+what,
       '# tool: '+tool+' (run by vitest in each tree; no draw); compared line by line by /tmp/next/differ-merged.py',
       '# base: '+base+' (lead/batch16) file '+b+' bytes '+str(os.path.getsize(W+b))+' lines '+str(len(lb)-1)+' sha256 '+sha(W+b),
       '# merged: the tree '+tree+' that git merge-tree --write-tree gives for the base and the head '+head+' (no conflict; no branch, no commit) file '+a+' bytes '+str(os.path.getsize(W+a))+' lines '+str(len(la)-1)+' sha256 '+sha(W+a),
       '# differing lines: '+str(len(rows)),
       'line\ttree\trow']
    for i,x,y in rows:
        o.append(str(i)+'\tbase\t'+y); o.append(str(i)+'\tmerged\t'+x)
    open(W+out,'w').write('\n'.join(o)+'\n')
    return rows,la,lb
r1,la,lb=diff('places-merged.tsv','places-base.tsv','places-differ-merged.tsv','/tmp/next/zz-places.test.ts','(b) the places of the pick-up messages at every tick of the whole take and at the state of each row under views that names a state: the base of the batch with the head merged in, against the base')
r2,ca,cb=diff('control-merged.tsv','control-base.tsv','control-differ-merged.tsv','/tmp/next/zz-control.test.ts','CONTROL for (b): at the start of every unit preset where a hand holds a thing, each hand lets its thing go; the things and words when the dropped words show: the base with the head merged in, against the base')
print('places differing', len(r1), 'of merged', len(la)-1, 'base', len(lb)-1, '| control differing', len(r2), 'of merged', len(ca)-1, 'base', len(cb)-1)
print('tails merged:', [x for x in la if x.startswith('# ')][:2]); print('tails base:', [x for x in lb if x.startswith('# ')][:2])
for i,x,y in r1[:6]: print('P',i,x[:150],'|',y[:150])
for i,x,y in r2[:20]:
    fx=x.split('\t'); fy=y.split('\t')
    print(i, fx[:4], 'base', fy[6:7], 'merged', fx[6:7])
