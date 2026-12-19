"""Bande-son originale du film Websolt, entièrement synthétisée (aucun échantillon extérieur : libre pour un usage commercial).

Musique électronique d'ambiance à 120 BPM (la mineur), en retrait, et effets synchronisés sur timeline.json :
souffle au plongeon, clics feutrés, montée à la création, impact doux à la révélation, carillon final.
Usage : python3 film/soundtrack.py  ->  film/rendu/bande-son.wav (48 kHz, stéréo)
"""
import json
import os
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, "timeline.json"), encoding="utf-8"))
SR = 48000
DUR = float(TL["duration"])
N = int(SR * DUR)
BPM = float(TL.get("bpm", 120))
BEAT = 60.0 / BPM
rng = np.random.default_rng(7)


def t_axis(n):
    return np.arange(n) / SR


def env_adsr(n, a, d, s, r, hold=None):
    """Enveloppe attaque / déclin / maintien / relâchement, en secondes."""
    out = np.zeros(n)
    ia, id_, ir = int(a * SR), int(d * SR), int(r * SR)
    ih = n - ir if hold is None else int(hold * SR)
    ih = max(ih, ia + id_)
    seg = np.concatenate([
        np.linspace(0, 1, max(ia, 1), endpoint=False),
        np.linspace(1, s, max(id_, 1), endpoint=False),
        np.full(max(ih - ia - id_, 0), s),
        np.linspace(s, 0, max(ir, 1)),
    ])
    out[: min(n, len(seg))] = seg[:n]
    return out


def onepole_lp(x, fc):
    """Filtre passe-bas d'ordre 1 ; fc peut varier dans le temps (tableau)."""
    fc = np.broadcast_to(np.asarray(fc, dtype=float), x.shape)
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a[i]) * x[i] + a[i] * acc
        y[i] = acc
    return y


def svf_bp(x, fc, q=1.2):
    """Filtre passe-bande à variable d'état (fréquence variable) pour les souffles."""
    fc = np.broadcast_to(np.asarray(fc, dtype=float), x.shape)
    f = 2 * np.sin(np.pi * np.clip(fc, 20, SR / 6) / SR)
    lp = bp = 0.0
    y = np.empty_like(x)
    damp = 1.0 / q
    for i in range(len(x)):
        hp = x[i] - lp - damp * bp
        bp += f[i] * hp
        lp += f[i] * bp
        y[i] = bp
    return y


def hp(x, fc):
    return x - onepole_lp(x, fc)


def note(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def place(bus, sig, at, gain=1.0, pan=0.0):
    """Ajoute un son mono ou stéréo au bus stéréo, à l'instant at (s), avec panoramique."""
    i = int(at * SR)
    if i >= N:
        return
    if sig.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        sig = np.stack([sig * l * 1.414, sig * r * 1.414], axis=1)
    j = min(N, i + len(sig))
    bus[i:j] += sig[: j - i] * gain


def reverb_ir(seconds=2.2, damp=3.2):
    n = int(seconds * SR)
    tt = t_axis(n)
    ir = rng.standard_normal((n, 2)) * np.exp(-damp * tt)[:, None]
    ir[:, 0] = onepole_lp(ir[:, 0], 5200)
    ir[:, 1] = onepole_lp(ir[:, 1], 4800)
    ir[: int(0.012 * SR)] = 0
    return ir / np.sqrt((ir ** 2).sum(axis=0))


def convolve(bus, ir):
    out = np.zeros_like(bus)
    n = len(bus) + len(ir) - 1
    size = 1 << (n - 1).bit_length()
    for c in range(2):
        out[:, c] = np.fft.irfft(np.fft.rfft(bus[:, c], size) * np.fft.rfft(ir[:, c], size), size)[: len(bus)]
    return out


# ---------------- musique ----------------
music = np.zeros((N, 2))
pads = np.zeros((N, 2))

# Progression : la m9 – fa maj7 – do maj7 – sol 6, un accord toutes les deux mesures (4 s).
CHORDS = [
    [57, 60, 64, 67, 71],  # Am9
    [53, 57, 60, 64, 69],  # Fmaj7
    [48, 55, 59, 64, 67],  # Cmaj7
    [55, 59, 62, 64, 71],  # G6
]
BAR2 = 8 * BEAT  # 4 s


def section_level(t):
    """Intensité de la musique selon le moment du film (en retrait sous la démonstration)."""
    pts = [(0, 0.55), (4, 0.7), (7, 0.85), (13.5, 1.0), (27, 1.0), (35, 0.8), (39.2, 0.6), (40, 0.0)]
    xs, ys = zip(*pts)
    return np.interp(t, xs, ys)


tt = t_axis(N)
# Nappe : sinus désaccordés et quelques harmoniques, filtrée, qui s'ouvre pendant le plongeon.
for k in range(int(np.ceil(DUR / BAR2))):
    start = k * BAR2
    length = min(BAR2 + 1.2, DUR - start)
    if length <= 0:
        break
    n = int(length * SR)
    t = t_axis(n)
    sig = np.zeros((n, 2))
    for m in CHORDS[k % 4]:
        f = note(m)
        for det, side in ((-0.09, 0), (0.08, 1)):
            ff = f * 2 ** (det / 12)
            sig[:, side] += (np.sin(2 * np.pi * ff * t) + 0.32 * np.sin(4 * np.pi * ff * t + 0.5) + 0.12 * np.sin(6 * np.pi * ff * t + 1.1))
    e = env_adsr(n, 0.9, 0.6, 0.85, 1.3)
    sig *= e[:, None] * 0.05
    place(pads, sig, start)
cut = 380 + 2600 * np.clip((tt - 2.5) / 5, 0, 1) ** 1.5
cut = np.where(tt > 34.5, cut * np.interp(tt, [34.5, 40], [1, 0.55]), cut)
for c in range(2):
    pads[:, c] = onepole_lp(pads[:, c], cut)
music += pads * 0.9

# Basse ronde, à partir de l'entrée dans le produit.
bass = np.zeros(N)
for b in range(int(DUR / BEAT)):
    t0 = b * BEAT
    if not (7.0 <= t0 < 35.0) or (27.0 <= t0 < 29.0):
        continue
    if b % 2:
        continue
    root = CHORDS[int(t0 // BAR2) % 4][0] - 12
    n = int(BEAT * 1.9 * SR)
    t = t_axis(n)
    f = note(root)
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)
    s *= env_adsr(n, 0.01, 0.25, 0.55, 0.3)
    bass[int(t0 * SR): int(t0 * SR) + n] += s[: max(0, min(n, N - int(t0 * SR)))] * 0.17
music += np.stack([bass, bass], axis=1)

# Arpège pincé en croches, avec écho pointé.
arp = np.zeros((N, 2))
pattern = [0, 2, 1, 3, 4, 3, 2, 1]
for b in range(int(DUR / (BEAT / 2))):
    t0 = b * BEAT / 2
    if not (4.0 <= t0 < 38.0):
        continue
    ch = CHORDS[int(t0 // BAR2) % 4]
    m = ch[pattern[b % 8]] + 12
    n = int(0.42 * SR)
    t = t_axis(n)
    f = note(m)
    s = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t) * np.exp(-t * 18)) * np.exp(-t * 7.5)
    s *= np.minimum(1, t * 400)
    g = 0.05 * (0.6 if t0 < 7 else 1.0) * (0.75 + 0.25 * np.sin(b * 0.7))
    place(arp, s, t0, g, pan=0.35 if b % 2 else -0.35)
d = int(BEAT * 0.75 * SR)
echo = np.zeros_like(arp)
echo[d:, 0] = arp[:-d, 1] * 0.38
echo[d:, 1] = arp[:-d, 0] * 0.38
echo[2 * d:] += arp[: -2 * d] * 0.15
arp += echo
for c in range(2):
    arp[:, c] = onepole_lp(arp[:, c], 5200)
music += arp

# Batterie légère : grosse caisse douce, charleston, claquement feutré.
drums = np.zeros((N, 2))
for b in range(int(DUR / BEAT)):
    t0 = b * BEAT
    groove = 7.0 <= t0 < 35.0 and not (27.0 <= t0 < 29.0)
    if groove and b % 2 == 0:
        n = int(0.5 * SR)
        t = t_axis(n)
        f = 48 + 80 * np.exp(-t * 32)
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
        place(drums, s, t0, 0.32)
    if groove and t0 >= 9.0:
        n = int(0.06 * SR)
        s = hp(rng.standard_normal(n), 7000) * np.exp(-t_axis(n) * 70)
        place(drums, s, t0 + BEAT / 2, 0.05, pan=0.25)
    if 16.0 <= t0 < 35.0 and not (27.0 <= t0 < 29.0) and b % 4 == 2:
        n = int(0.25 * SR)
        t = t_axis(n)
        s = svf_bp(rng.standard_normal(n), 1500, 1.4) * np.exp(-t * 22)
        place(drums, s, t0, 0.16, pan=-0.1)
music += drums

lvl = section_level(tt)
music *= lvl[:, None]

# ---------------- effets ----------------
sfx = np.zeros((N, 2))


def whoosh(dur):
    n = int(dur * SR)
    t = t_axis(n)
    k = t / dur
    noise = rng.standard_normal(n)
    fc = 250 + 4200 * k ** 2.2
    s = svf_bp(noise, fc, 0.9)
    e = np.sin(np.pi * np.clip(k, 0, 1)) ** 1.6 * (0.3 + 0.7 * k)
    s *= e
    return np.stack([s * (1 - 0.3 * k), s * (0.7 + 0.3 * k)], axis=1)


def swish(dur=0.45):
    n = int(dur * SR)
    t = t_axis(n)
    k = t / dur
    s = svf_bp(rng.standard_normal(n), 900 + 3800 * k, 1.1) * np.sin(np.pi * k) ** 2
    return np.stack([s * (1 - k), s * k], axis=1)


def click():
    n = int(0.09 * SR)
    t = t_axis(n)
    body = np.sin(2 * np.pi * 1150 * t) * np.exp(-t * 95)
    tick = onepole_lp(rng.standard_normal(n), 3200) * np.exp(-t * 220)
    return (body * 0.7 + tick * 0.6) * 0.9


def type_tick():
    n = int(0.05 * SR)
    t = t_axis(n)
    return (onepole_lp(rng.standard_normal(n), 4000) * np.exp(-t * 180) + np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 160) * 0.3) * 0.55


def rise(dur):
    n = int(dur * SR)
    t = t_axis(n)
    k = t / dur
    f = 180 * 2 ** (k * 2.2)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    noise = svf_bp(rng.standard_normal(n), 600 + 5000 * k ** 2, 1.0)
    s = (tone * 0.35 + noise * 0.8) * k ** 2.4
    return np.stack([s, s], axis=1)


def impact(gain=1.0):
    n = int(2.2 * SR)
    t = t_axis(n)
    f = 38 + 50 * np.exp(-t * 7)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.6)
    air = onepole_lp(rng.standard_normal(n), 1800) * np.exp(-t * 6) * 0.5
    shimmer = sum(np.sin(2 * np.pi * note(m) * t) for m in (81, 88, 93)) * np.exp(-t * 2.2) * 0.05
    s = (boom * 0.9 + air + shimmer) * gain
    s *= np.minimum(1, t * 300)
    return np.stack([s, s * 0.96], axis=1)


def pop():
    n = int(0.16 * SR)
    t = t_axis(n)
    f = 520 + 520 * (t / t[-1])
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 26) * 0.6


def chime(gain=1.0):
    n = int(3.0 * SR)
    t = t_axis(n)
    s = np.zeros(n)
    for m, a, dcy in ((81, 1.0, 2.0), (88, 0.6, 2.6), (93, 0.45, 3.0), (100, 0.2, 4.0)):
        s += a * np.sin(2 * np.pi * note(m) * t) * np.exp(-t * dcy)
    s *= np.minimum(1, t * 500) * 0.22 * gain
    return np.stack([s * 0.9, s], axis=1)


duck = np.ones(N)


def duck_at(at, depth=0.55, length=0.9):
    i = int(at * SR)
    n = int(length * SR)
    if i >= N:
        return
    curve = 1 - depth * np.exp(-t_axis(n) * 4.5)
    j = min(N, i + n)
    duck[i:j] = np.minimum(duck[i:j], curve[: j - i])


for k in TL["cursor"]:
    if k.get("click"):
        place(sfx, click(), k["t"] - 0.01, 0.55, pan=0.1)
for s in TL["sound"]:
    kind, at, g = s["type"], s["t"], s.get("gain", 1.0)
    if kind == "whoosh":
        place(sfx, whoosh(s.get("dur", 2.5)), at, 0.32 * g)
    elif kind == "swish":
        place(sfx, swish(), at - 0.1, 0.22 * g)
    elif kind == "rise":
        place(sfx, rise(s.get("dur", 1.0)), at, 0.22 * g)
    elif kind == "impact":
        place(sfx, impact(g), at, 0.55)
        duck_at(at, 0.6 * g, 1.4)
    elif kind == "type":
        place(sfx, type_tick(), at, 0.5 * g, pan=-0.15)
    elif kind == "pop":
        place(sfx, pop(), at, 0.6 * g)
    elif kind == "chime":
        place(sfx, chime(g), at, 1.25)
        duck_at(at, 0.25, 1.0)

music *= onepole_lp(duck, 30)[:, None]

# Bus commun : réverbération légère, puis limiteur doux.
dry = music + sfx
wet = convolve(music * 0.5 + sfx * 0.35, reverb_ir())
mix = dry + wet * 0.28
fade = np.clip((DUR - tt) / 1.6, 0, 1) ** 1.3
fadein = np.clip(tt / 0.25, 0, 1)
mix *= (fade * fadein)[:, None]
peak = np.max(np.abs(mix)) or 1
mix = np.tanh(mix / peak * 1.25) / np.tanh(1.25) * 0.89

os.makedirs(os.path.join(HERE, "rendu"), exist_ok=True)
out = os.path.join(HERE, "rendu", "bande-son.wav")
pcm = (np.clip(mix, -1, 1) * 32767).astype("<i2")
with wave.open(out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("bande-son", out, f"{DUR:.1f} s")
