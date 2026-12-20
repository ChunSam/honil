import json,hashlib,collections
from PIL import Image,ImageChops
d="coverage/boundaries/europe-500-lossless/screens/"
p=d+hashlib.sha256(open(d+'index.json','rb').read()).hexdigest()
a=json.load(open('coverage/boundaries/2-europe/screens/pixels.json'))
views=json.load(open(d+'index.json'))
g=collections.defaultdict(list)
for v,x,y,h,u,w in a['outside']:g[v,x,y,h].append((u,w))
stats=[]
for (v,x,y,h),points in g.items():
 f=next(t for t in views if t['v']==v)['frames']
 i=f.index([y,x,h])
 b,c=[Image.open(f'{p}/{v}-{m}-{i}.png').convert('RGB') for m in ['old','new']]
 z=ImageChops.difference(b,c)
 for u,w in points:
  stats.append([v,i,u,w,max(z.getpixel((u,w))),max(j for l,j in z.crop((max(0,u-4),max(0,w-4),min(384,u+5),min(384,w+5))).getextrema())])
for mask in [False,True]:
 rows=[r for r in stats if (860<=next(t["start"] for t in views if t["v"]==r[0])<=935)==mask]
 if rows: print(len(rows),max(r[4] for r in rows),max(r[5] for r in rows),sum(r[4]>40 for r in rows),sum(r[5]>40 for r in rows))
json.dump(stats,open(d+'europe-results.json','w'))
