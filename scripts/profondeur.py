# Calcule la carte de profondeur de chaque photo d'un dossier (modèle MiDaS small, licence MIT).
# Usage : python3 scripts/profondeur.py <modele.onnx> <photos> <destination> [largeur]
import sys, os, numpy as np, onnxruntime as ort
from PIL import Image, ImageFilter
model, src, dst = sys.argv[1], sys.argv[2], sys.argv[3]
width = int(sys.argv[4]) if len(sys.argv) > 4 else 640
os.makedirs(dst, exist_ok=True)
sess = ort.InferenceSession(model, providers=["CPUExecutionProvider"])
inp = sess.get_inputs()[0]
print("entrée", inp.name, inp.shape)
mean, std = np.array([0.485, 0.456, 0.406], dtype=np.float32), np.array([0.229, 0.224, 0.225], dtype=np.float32)
for name in sorted(os.listdir(src)):
    if not name.endswith(".jpg"): continue
    im = Image.open(os.path.join(src, name)).convert("RGB")
    x = (np.asarray(im.resize((256, 256), Image.BICUBIC), dtype=np.float32) / 255.0 - mean) / std
    out = sess.run(None, {inp.name: x.transpose(2, 0, 1)[None]})[0][0]
    d = (out - out.min()) / max(1e-6, out.max() - out.min())      # 1 = proche, 0 = loin
    w = width; h = round(w * im.height / im.width)
    depth = Image.fromarray((d * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC).filter(ImageFilter.GaussianBlur(3))
    depth.save(os.path.join(dst, name), quality=82 if width >= 640 else 74, optimize=True)
    print(name, im.size, "->", depth.size, "moyenne", round(float(d.mean()), 2))
