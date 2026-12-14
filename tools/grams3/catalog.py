"""Offline compiler: USDA Standard Reference release 28, FOOD_DES, WEIGHT and NUT_DATA."""
from pathlib import Path
import sys,csv,json,re,collections,gzip,base64
H=Path(__file__).resolve().parents[2]
root=Path(sys.argv[1])
def read(p):
 return csv.reader((root/p).open(encoding='latin1'),delimiter='^',quotechar='~')
des={r[0]:r[1:3] for r in read('FOOD_DES.txt')}
val=collections.defaultdict(dict)
for r in read('NUT_DATA.txt'):
 if r and r[1] in '203 204 205 208 291 307 269'.split():val[r[0]][r[1]]=float(r[2])
orig=json.loads((H/'src/athlete.json').read_text())['foods']
def macro(n):
 v=val[n]
 return tuple(v.get(k) for k in ['208','203','205','204'])
def close(n,f):return all(abs(val[n].get(k,-2000)-f[key])<=(.05 if f[key]>=10 else .005)+.00001 for key,k in zip(['k','p','c','f','fi','na'],['208','203','205','204','291','307']))
mat={f['id']:[n for n in des if close(n,f)] for f in orig[:122]}
assert len(val)==len(des)==8789
w=collections.defaultdict(list)
for r in read('WEIGHT.txt'):
 if r and float(r[2])>0 and float(r[4])>0:w[r[0]].append([r[3],float(r[2]),float(r[4])])
audit=[]
for f in orig:
 ids=mat.get(f['id'],[])
 audit.append([f['id'],f['n'],'local' if f.get('draft') else 'unique' if len(ids)==1 else 'ambiguous' if ids else 'different',[[n,des[n][1]] for n in ids]])
groups={'0100':'ألبان وبيض','0200':'أعشاب وتوابل','0400':'دهون وزيوت','0500':'دواجن','0600':'شوربات وصلصات','0800':'حبوب الإفطار','0900':'فواكه','1100':'خضروات','1200':'مكسّرات وبذور','1300':'لحوم بقرية','1400':'مشروبات','1500':'أسماك','1600':'بقوليات','1700':'لحوم','1800':'مخبوزات','1900':'حلويات','2000':'حبوب ومكرونة'}
skip=set(n for ids in mat.values() for n in ids)
bags=collections.defaultdict(list)
for n,(g,name) in des.items():
 if g not in groups or n in skip or re.search(r'pork|ham\b|bacon|alcohol|wine|beer|liqueur|lard|gelatin|whisk[e]?y|rum\b|infant|baby|cocktail|wild boar|imitation|shortening|unprepared mix|dog food',name,re.I):continue
 kcal,p,c,f=macro(n)
 if not (0<kcal<=910 and p+c+f<=101 and 0<=min(p,c,f) and abs(kcal-4*(c+p)-9*f)<=max(35,kcal*.16) and '291' in val[n] and '307' in val[n]):continue
 bags[g].append([n,groups[g],name,kcal,p,c,f,val[n]['291'],val[n]['307'],w[n][:4]])
for rows in bags.values():rows.sort(key=lambda x:(not x[-1],len(x[2]),x[0]))
out=[]
while any(bags.values()) and len(out)<3000:
 for k in groups:
  if bags[k] and len(out)<3000:out.append(bags[k].pop(0))
assert len(out)==len(set(x[0] for x in out))==3000
assert ['large',1,50] in w['01129'] and ['tablespoon',1,13.5] in w['04053'] and ['tsp',1,4.5] in w['04053']
data=dict(audit=audit,rows=out,source='USDA SR28',egg=w['01129'],oil=w['04053'])
(H/'src/grams3/catalog.b64').write_text(base64.b64encode(gzip.compress(json.dumps(data,ensure_ascii=False,separators=(',',':')).encode(),mtime=0)).decode())
print(collections.Counter(r[2] for r in audit),len(out))
