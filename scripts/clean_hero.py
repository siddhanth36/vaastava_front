"""Erase the baked-in text/UI from the reference so HTML can render it live."""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, out = sys.argv[1], sys.argv[2]
img = Image.open(src).convert("RGB")
a = np.asarray(img).astype(np.float32)
H, W = a.shape[:2]
m = np.zeros((H, W), np.float32)
# (x0, y0, x1, y1) in 1600x900 reference coordinates
for x0, y0, x1, y1 in [
    (110, 35, 525, 232),    # emblem + wordmark + subtitle + swoosh
    (110, 262, 700, 410),   # headline
    (115, 410, 205, 432),   # gold rule
    (115, 440, 540, 505),   # supporting text
    (115, 530, 665, 640),   # icon row
    (115, 655, 450, 728),   # CTA
    (1345, 55, 1565, 135),  # consultant name
]:
    m[y0:y1, x0:x1] = 1
def box(x, r, axis):
    c = np.cumsum(np.pad(x, [(r + 1, r) if i == axis else (0, 0) for i in range(2)], mode="edge"), axis)
    hi = np.take(c, range(2 * r + 1, c.shape[axis]), axis)
    lo = np.take(c, range(0, c.shape[axis] - 2 * r - 1), axis)
    return (hi - lo) / (2 * r + 1)

def blur(x, r):  # 3 box passes per axis ≈ gaussian
    for _ in range(3):
        x = box(box(x, r, 0), r, 1)
    return x

keep = 1 - m
res = a.copy()
# Normalised convolution, coarse → fine, so holes fill from surrounding background only.
for r in (45,):
    k = lambda x: blur(x, r)
    num = np.stack([k((res[..., c] * keep).astype(np.float32)) for c in range(3)], -1)
    den = k(keep.astype(np.float32))[..., None]
    fill = num / np.maximum(den, 1e-4)
    res = np.where(m[..., None] > 0, fill, a)
# Feathered composite to hide rectangle edges
fm = blur(m, 4)[..., None]
final = a * (1 - fm) + res * fm
# Fine grain so the filled areas don't look plasticky
final += np.random.default_rng(1).normal(0, 1.6, final.shape)
Image.fromarray(np.clip(final, 0, 255).astype(np.uint8)).save(out, quality=95)
