import sys
p=sys.argv[1]; n=int(sys.argv[2]); s=open(p,encoding='utf-8').read()
a="- Open step: batches: batch%d is on `main`; batch%d is not cut."%(n-1,n)
b="- Open step: batches: batch%d is on `main`; batch%d is not cut."%(n,n+1)
assert s.count(a)==1; s=s.replace(a,b); print(len(a.encode()),len(b.encode()))
open(p,'w',encoding='utf-8').write(s)
