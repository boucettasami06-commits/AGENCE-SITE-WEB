# Planche-contact de photos Pexels : télécharge chaque identifiant en petit format et les assemble en une image numérotée.
# Usage : python3 scripts/planche.py sortie.jpg 31393439 2098143 ...
import sys, io, urllib.request
from PIL import Image, ImageDraw

out, ids = sys.argv[1], sys.argv[2:]
W, H, COLS = 420, 300, 4
cells = []
for i in ids:
    url = f"https://images.pexels.com/photos/{i}/pexels-photo-{i}.jpeg?auto=compress&cs=tinysrgb&w=640&fm=jpg"
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0", "Accept": "image/jpeg"})
        im = Image.open(io.BytesIO(urllib.request.urlopen(req, timeout=25).read())).convert("RGB")
        full = f"{im.width}x{im.height}"
        im.thumbnail((W, H))
        cells.append((i, im, "paysage" if im.width >= im.height else "portrait"))
    except Exception as e:
        print(i, "ECHEC", e)
rows = (len(cells) + COLS - 1) // COLS
sheet = Image.new("RGB", (COLS * W, max(1, rows) * (H + 26)), "#111")
d = ImageDraw.Draw(sheet)
for n, (i, im, o) in enumerate(cells):
    x, y = (n % COLS) * W, (n // COLS) * (H + 26)
    sheet.paste(im, (x + (W - im.width) // 2, y + 26 + (H - im.height) // 2))
    d.text((x + 8, y + 6), f"{i}  ({o})", fill="#fff")
sheet.save(out, quality=80)
print("planche", out, len(cells), "photos")
