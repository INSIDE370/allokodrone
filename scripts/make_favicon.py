"""Génère un favicon à partir du pictogramme logo (sans wordmark)."""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
logo = Image.open(ROOT / "images" / "logo-dark.png").convert("RGBA")

# Pictogramme drone/bowl uniquement (le texte devient illisible en 16–32px)
w, h = logo.size
mark = logo.crop((0, 0, w, int(h * 0.56)))
bbox = mark.getbbox()
if bbox:
    mark = mark.crop(bbox)

mw, mh = mark.size
SIZE = 128
# Marge ~12% : visible, sans coller / déborder des bords de l’onglet
MARGIN = 16
inner = SIZE - MARGIN * 2
scale = min(inner / mw, inner / mh)
nw = max(1, int(mw * scale))
nh = max(1, int(mh * scale))
mark = mark.resize((nw, nh), Image.Resampling.LANCZOS)

canvas = Image.new("RGBA", (SIZE, SIZE), (30, 39, 25, 255))
canvas.paste(mark, ((SIZE - nw) // 2, (SIZE - nh) // 2), mark)

outs = [ROOT / "web" / "public", ROOT / "public", ROOT / "images"]
for folder in outs:
    folder.mkdir(parents=True, exist_ok=True)
    for side, name in (
        (16, "favicon-16.png"),
        (32, "favicon-32.png"),
        (48, "favicon-48.png"),
        (180, "apple-touch-icon.png"),
    ):
        canvas.resize((side, side), Image.Resampling.LANCZOS).save(folder / name, optimize=True)
    icons = [canvas.resize((side, side), Image.Resampling.LANCZOS) for side in (16, 32, 48)]
    icons[0].save(
        folder / "favicon.ico",
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48)],
        append_images=icons[1:],
    )
    print(folder.name, "ok")
print("done")
