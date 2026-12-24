from pathlib import Path
from PIL import Image, ImageChops

root = Path("coverage/boundaries")
for year in (1401, 1402, 1406, 1407, 1408, 1409, 1414, 1415):
    stem = f"{year}-37.61-22.64"
    current = Image.open(root / "argos-production" / (stem + ".png")).convert("RGB")
    assert current.size == (738, 765)
    for draft in (0, 1):
        source = root / "west-1000-preview" / f"{stem}-{draft}.png"
        delta = ImageChops.difference(current, Image.open(source).convert("RGB"))
        assert delta.crop((0, 726, 738, 765)).getbbox() == (503, 0, 605, 39)
        box = delta.crop((0, 0, 738, 726)).getbbox()
        if draft or year in (1401, 1415):
            assert box is None
        else:
            assert box and box[:2] == (368, 378)
