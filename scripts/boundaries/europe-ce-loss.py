import json, hashlib
from pathlib import Path
from PIL import Image, ImageChops

root = Path("coverage/boundaries/europe-ce-lossless/screens")
raw = (root / "index.json").read_bytes()
folder = root / hashlib.sha256(raw).hexdigest()
result = []
cases = {(v,tuple(point)):(j,channels,peak,boxes) for v,j,channels,peak,point,boxes in json.loads((root.parents[1]/"1-europe/screens/replay.json").read_bytes())}
stats = []
for view in json.loads(raw):
    v = view["v"]
    for i, point in enumerate(view["frames"]):
        a, b = [Image.open(folder / f"{v}-{mode}-{i}.png").convert("RGB") for mode in ("old","new")]
        diff = ImageChops.difference(a,b)
        result.append([v,i,point,diff.getbbox(),max(hi for lo,hi in diff.getextrema())])
        key = (v,tuple(point))
        if key not in cases:
            assert not diff.getbbox()
            continue
        j,channels,peak,boxes = cases.pop(key)
        points = []
        for y in range(384):
            for x in range(384):
                delta = max(diff.getpixel((x,y)))
                if delta and not any(l<=x<=r and t<=y<=b for (l,r),(t,b) in boxes):
                    points.append([x,y,delta])
        stats.append([v,j,channels,peak,points])
assert not cases
print(len(stats), sum(len(r[-1]) for r in stats),max(len(r[-1]) for r in stats))
Path("docs/review/boundaries/europe-ce-low.json").write_text(json.dumps(stats)+"\n")
Path("docs/review/boundaries/europe-ce-loss.json").write_text(json.dumps(result)+"\n")
