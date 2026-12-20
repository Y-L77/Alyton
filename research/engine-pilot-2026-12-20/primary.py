"""First cohort. Run from this directory with Python 3.10 or newer."""
import json,csv,statistics as st,random
from collections import Counter
def read(f):
 with open(f+'.csv',encoding='utf-8-sig') as fp: return list(csv.DictReader(fp))
roots=read('roots')
runs=read('exact')
aster=read('aster')
def subset(g,b,level=1):
 a=[r for r in runs if r["game"]==g and int(r["tier"])==level and int(r["budget"])==b]
 assert len(a)==(48 if g=='R' else 192)
 return sorted(a,key=lambda r:int(r['id']))
def avg(rs,k):return st.mean(float(x[k]) for x in rs)
def stats(a):
 return [sum(int(x[k]) for x in a) for k in ('win','optimal')]+[round(avg(a,k),3) for k in ('depth','nodes','ms')]+[round(avg(a,'nodes')*1000/avg(a,'ms')),sum(int(x['depth'])==0 for x in a)]
out={}
for g in 'CNAR':
 r=[x for x in roots if x['game']==g]
 assert len(r)==(48 if g=='R' else 192)
 z=[int(x['win'])/int(x['legal']) for x in r]
 out[g]={'chance':[round(x,5) for x in [min(z),st.mean(z),max(z)]],'distinct':len(set(x['pos'] for x in r))}
 for b in [250,2000,16000,64000,-2,-12,-50]:
  a=subset(g,b)
  out[g][b]=stats(a)
  for x in a:
   assert str(x['after'])==dict(v.split('=') for v in r[int(x['id'])]['values'].split())[x['move']]
  if b==16000:
   out[g]['quiet']=[[q,len(u),sum(int(x['optimal']) for x in u)] for q in ['0','1'] if (u:=[x for x in a if r[int(x['id'])]['quiet']==q])]
   out[g]['delay']=round(st.mean(int(x['after'])-int(x['dtm']) for x in a if int(x['win'])),4)
   out[g]['h']=[sum(int(x['optimal']) for x in a if int(x['dtm'])==h) for h in (3,5,7,9)]
out['specialist']={b:stats([x for x in aster if int(x['budget'])==b]) for b in (2000,16000,-12)}
assert len(aster)==576
def bootstrap(b,k):
 rng=random.Random(90541)
 p=[[sum(int(x[k]) for x in subset(g,b) if int(x['dtm'])==h)/48 for h in (3,5,7,9)] for g in 'AC']
 samples=sorted(sum(sign*sum(rng.random()<p0 for _ in range(48)) for sign,z in zip([1,-1],p) for p0 in z)/192 for _ in range(5000))
 return [round((sum(p[0])-sum(p[1]))/4,5),samples[125],samples[4875]]
out['gap']={str(b)+k:bootstrap(b,k) for b in [16000,-12] for k in ['win','optimal']}
print(json.dumps(out))

