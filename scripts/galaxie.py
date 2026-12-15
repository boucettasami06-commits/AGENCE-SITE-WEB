"""Prépare les calques du fond animé « galaxies » à partir de l'image d'origine.

Usage :  python3 scripts/galaxie.py public/galaxie/hd.webp public/galaxie

source.webp est l'image d'origine (1200 × 680). hd.webp en est la version haute définition (2400 × 1360),
obtenue par super-résolution ×4 (Real-ESRGAN) puis réduction de moitié. Le script accepte l'une ou l'autre :
la géométrie est exprimée en unités de l'image d'origine et mise à l'échelle.

Produit :
  fond.webp      le ciel sans les deux galaxies (zones reconstituées derrière elles)
  orange.webp    la galaxie au noyau orangé, vue « de face » (redressée dans le plan de son disque), avec transparence
  bleue.webp     la galaxie bleue, même principe
  galaxies.json  la géométrie utilisée par l'animation (noyaux, inclinaison, taille)

Les galaxies sont redressées pour pouvoir tourner dans le plan de leur disque : l'animation
fait tourner la texture de face, puis la réincline comme sur l'image. Dépendances : Pillow, NumPy.
"""
import json, math, sys
import numpy as np
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
# Noyau (x, y), demi-grand axe en pixels, rapport petit axe / grand axe, angle du grand axe (degrés, y vers le bas).
GALAXIES = {
    "orange": {"c": [562.0, 381.0], "R": 250.0, "b": 0.46, "phi": -27.0},
    "bleue": {"c": [728.0, 216.0], "R": 215.0, "b": 0.54, "phi": -50.0},
}

im = Image.open(SRC).convert("RGB")
W, H = im.size
K = W / 1200.0  # échelle par rapport à l'image d'origine
UNITS = json.loads(json.dumps(GALAXIES))  # géométrie en unités d'origine, pour galaxies.json
for g in GALAXIES.values():
    g["c"] = [g["c"][0] * K, g["c"][1] * K]
    g["R"] *= K
SIZE = int(round(768 * K))  # côté des textures de face
src = np.asarray(im).astype(np.float32) / 255.0
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)


def blur(a, sigma):
    """Flou gaussien d'un tableau flottant (une ou trois couches), bords prolongés en miroir."""
    if a.ndim == 3:
        return np.dstack([blur(a[..., k], sigma) for k in range(a.shape[2])])
    pad = int(min(max(a.shape), sigma * 3) + 1)
    big = np.pad(a, pad, mode="reflect") if pad < min(a.shape) else np.pad(a, pad, mode="symmetric")
    fy = np.fft.fftfreq(big.shape[0])[:, None]
    fx = np.fft.rfftfreq(big.shape[1])[None, :]
    kernel = np.exp(-2 * (math.pi * sigma) ** 2 * (fx * fx + fy * fy))
    out = np.fft.irfft2(np.fft.rfft2(big) * kernel, s=big.shape)
    return out[pad:-pad, pad:-pad].astype(np.float32)


def radius(g):
    """Distance au noyau dans le plan du disque, en fraction du rayon (1 = bord)."""
    p = math.radians(g["phi"])
    dx, dy = xx - g["c"][0], yy - g["c"][1]
    u = dx * math.cos(p) + dy * math.sin(p)
    v = (-dx * math.sin(p) + dy * math.cos(p)) / g["b"]
    return np.sqrt(u * u + v * v) / g["R"]


def smooth(a, lo, hi):
    t = np.clip((a - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)


# 1. Fond : on efface les deux disques et on reconstitue ce qu'il y a derrière.
hole = np.zeros((H, W), np.float32)
for g in GALAXIES.values():
    hole = np.maximum(hole, 1 - smooth(radius(g), 0.8, 1.12))
known = 1 - hole
fill = np.zeros_like(src)
weight = np.zeros((H, W), np.float32)
# Diffusion à plusieurs échelles : les couleurs du pourtour gagnent l'intérieur, sans silhouette résiduelle.
for sigma in (12, 30, 70, 140):
    num, den = blur(src * known[..., None], sigma * K), blur(known, sigma * K)
    layer = num / np.maximum(den, 1e-4)[..., None]
    take = np.clip(den * 3, 0, 1) * (1 - np.clip(weight, 0, 1))
    fill += layer * take[..., None]
    weight += take
fill /= np.maximum(weight, 1e-4)[..., None]
fill *= 0.82  # derrière les galaxies, le ciel est un peu plus sombre que leur pourtour lumineux
# Un semis d'étoiles discrètes, pour que la zone reconstituée ne soit pas lisse.
rng = np.random.default_rng(4260)
stars = np.zeros((H, W), np.float32)
for _ in range(int(900 * K * K)):
    x, y = rng.integers(0, W), rng.integers(0, H)
    stars[y, x] = rng.random() ** 3
stars = np.clip(blur(stars, 0.7) * 9, 0, 1)  # étoiles fines : elles gardent la même taille en pixels
fill = np.clip(fill + stars[..., None] * np.array([0.85, 0.9, 1.0], np.float32) * 0.8, 0, 1)
fond = src * known[..., None] + fill * hole[..., None]
Image.fromarray((np.clip(fond, 0, 1) * 255).astype(np.uint8)).save(f"{OUT}/fond.webp", quality=88, method=6)

# 2. Chaque galaxie, redressée dans le plan de son disque, avec un masque progressif.
lum_all = blur(src.mean(axis=2), 1.6 * K)
base = blur(fond.mean(axis=2), 6 * K)


def sample(a, x, y):
    """Lecture bilinéaire d'un tableau aux positions (x, y)."""
    x0, y0 = np.clip(np.floor(x).astype(int), 0, W - 2), np.clip(np.floor(y).astype(int), 0, H - 2)
    fx, fy = np.clip(x - x0, 0, 1), np.clip(y - y0, 0, 1)
    if a.ndim == 3:
        fx, fy = fx[..., None], fy[..., None]
    top = a[y0, x0] * (1 - fx) + a[y0, x0 + 1] * fx
    bot = a[y0 + 1, x0] * (1 - fx) + a[y0 + 1, x0 + 1] * fx
    return top * (1 - fy) + bot * fy


for name, g in GALAXIES.items():
    t = (np.arange(SIZE, dtype=np.float32) + 0.5) / SIZE * 2 - 1
    u, v = np.meshgrid(t * g["R"], t * g["R"])
    p = math.radians(g["phi"])
    x = g["c"][0] + u * math.cos(p) - v * g["b"] * math.sin(p)
    y = g["c"][1] + u * math.sin(p) + v * g["b"] * math.cos(p)
    inside = ((x >= 0) & (x <= W - 1) & (y >= 0) & (y <= H - 1)).astype(np.float32)
    rgb = sample(src, x, y)
    r = np.sqrt(u * u + v * v) / g["R"]
    # Masque : plein au cœur, fondu vers le bord du disque ; les zones aussi sombres que le ciel deviennent
    # transparentes (les étoiles du fond y restent fixes), les bras lumineux sont conservés.
    excess = sample(lum_all, x, y) - sample(base, x, y) * 0.9
    matte = np.maximum(smooth(excess, 0.015, 0.14), 1 - smooth(r, 0.12, 0.34))
    alpha = matte * (1 - smooth(r, 0.58, 0.97)) * inside
    alpha = np.clip(blur(alpha, 2.0 * K), 0, 1)
    rgba = np.dstack([rgb, alpha])
    Image.fromarray((np.clip(rgba, 0, 1) * 255).astype(np.uint8), mode="RGBA").save(f"{OUT}/{name}.webp", quality=90, method=6)

json.dump({"width": 1200, "height": int(round(H / K)), "galaxies": UNITS}, open(f"{OUT}/galaxies.json", "w"), indent=2)
print("calques écrits dans", OUT)
