import json, hashlib
from pathlib import Path
from PIL import Image, ImageChops

root = Path("coverage/boundaries/west-ce-lossless/screens")
raw = (root / "index.json").read_bytes()
folder = root / hashlib.sha256(raw).hexdigest()
result = []
for view in json.loads(raw):
    v = view["v"]
    for i, point in enumerate(view["frames"]):
        a, b = [Image.open(folder / f"{v}-{mode}-{i}.png").convert("RGB") for mode in ("old","new")]
        diff = ImageChops.difference(a,b)
        result.append([v,i,point,diff.getbbox(),max(hi for lo,hi in diff.getextrema())])
print(result)
Path("docs/review/boundaries/west-ce-loss.json").write_text(json.dumps(result)+"\n")
