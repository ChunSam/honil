from pathlib import Path
from PIL import Image
import hashlib
import json

root = Path("coverage/boundaries/europe-ce-lossless/screens")
raw = (root / "index.json").read_bytes()
folder = root / hashlib.sha256(raw).hexdigest()
index = {r["v"]: r["frames"] for r in json.loads(raw)}
views = {r["v"]: r["frames"] for r in json.loads((root.parents[1] / "1-europe/screens/index.json").read_text())}
stats = json.loads(Path("docs/review/boundaries/europe-ce-low.json").read_text())
checks = []
for v, i, _, _, points in stats:
    if not points:
        continue
    j = index[v].index(views[v][i])
    images = [Image.open(folder / f"{v}-{m}-{j}.png").convert("RGB") for m in ("old", "new")]
    for x, y, delta in points:
        checks.append(max(hi-lo for im in images for lo, hi in im.crop((max(0,x-1),max(0,y-1),min(384,x+2),min(384,y+2))).getextrema()))
print(len(checks),min(checks),sum(c<20 for c in checks))
