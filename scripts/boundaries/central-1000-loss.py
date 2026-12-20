import json,hashlib,collections
from PIL import Image,ImageChops
d="coverage/boundaries/central-1000-lossless/screens/"
p=d+hashlib.sha256(open(d+'index.json','rb').read()).hexdigest()
a=json.load(open('docs/review/boundaries/central-1000-pixels.json'))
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
assert len(stats)==len(a['outside'])
print(collections.Counter((r[4],r[5]) for r in stats))
contacts=[]
for view in views:
 for i,(lat,lon,h) in enumerate(view["frames"]):
  if lat not in [57.28,56.88,57.66]:continue
  v=view["v"]
  b,c=[Image.open(f'{p}/{v}-{m}-{i}.png').convert('RGB') for m in ['old','new']]
  z=ImageChops.difference(b,c)
  for q,pixel in enumerate(z.getdata()):
   if max(pixel)>40:stats.append([v,i,q%z.width,q//z.width,max(pixel)])
  contacts.append([v,i,lat,lon,max(j for l,j in z.getextrema()),sum(max(x)>40 for x in z.getdata())])
assert len(contacts)==9
print(contacts[:6])
json.dump(dict(stats=stats,contacts=contacts),open(d+'central-results.json','w'))
