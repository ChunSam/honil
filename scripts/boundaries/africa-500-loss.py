import time
from collections import Counter
from pathlib import Path
from math import sin, cos, radians, tan, floor, ceil
import hashlib
import json
from PIL import Image, ImageChops, ImageDraw

root=Path("coverage/boundaries/africa-500-lossless/screens")
raw = (root / "index.json").read_bytes()
digest = lambda b: hashlib.sha256(b).hexdigest()
folder = root / digest(raw)
rules = [r for group in ("byzantine-maltese","byzantine-djerba") for r in json.loads(Path(f"data-src/{group}-islands.json").read_bytes())["rules"]]
ledger, residual = [], []
tested, changed = Counter(), Counter()

def box(rule, y, x, h):
    points = []
    for lon, lat in rule["ring"]:
        u, t, w = radians(lat), radians(lon-x), radians(y)
        k = 192 / tan(radians(25)) / ((1+h)/1.0005-sin(u)*sin(w)-cos(u)*cos(w)*cos(t))
        points.append((192+k*cos(u)*sin(t), 192-k*(cos(w)*sin(u)-sin(w)*cos(u)*cos(t))))
    xs, ys = zip(*points)
    return floor(min(xs))-2, floor(min(ys))-2, ceil(max(xs))+2, ceil(max(ys))+2

for view in json.loads(raw):
    start = time.process_time()
    v = view["v"]
    for i, frame in enumerate(view["frames"]):
        files = [folder / f"{v}-{mode}-{i}.png" for mode in ("old","new")]
        hashes = [digest(p.read_bytes()) for p in files]
        j,target=view["sources"][i]
        label="replay" if target else "setup"
        tested[label]+=1
        a,b = [Image.open(p) for p in files]
        assert a.size == b.size == (384,384)
        bounds = None
        if hashes[0]!=hashes[1]:
            diff = ImageChops.difference(a.convert("RGB"),b.convert("RGB"))
            bounds = diff.getbbox()
            if bounds:
                changed[label]+=1
                draw = ImageDraw.Draw(diff)
                for rule in rules:
                    if not rule["start"] <= view["start"] <= rule["end"]: continue
                    draw.rectangle(box(rule,*frame),fill=0)
                if diff.getbbox():
                    residual.append([v,i,diff.getbbox(),diff.getextrema()])
        ledger.append([v,i,j,*hashes,bounds])
        a.close()
        b.close()
    time.sleep(time.process_time()-start)
assert len(ledger)*2 == len(list(folder.iterdir()))

data = json.dumps(ledger).encode()
(root / "ledger.json").write_bytes(data)
result = dict(index=digest(raw),ledger=digest(data),tested=tested,changed=changed,residual=residual)
Path("docs/review/boundaries/africa-500-loss.json").write_text(json.dumps(result)+"\n")
print(tested,changed,len(residual),residual[:2])
assert not residual
