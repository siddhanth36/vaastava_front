"""Environmental layers for the hero (1600×900 artwork coords).
- Leaves: cut branch + leaves into 3 transparent pieces (split at natural gaps), and fill the background behind
  them so a swaying overlay never reveals a ghost copy.
- Water: alpha mask of the water surface only (no lotus, pads, platform or figure).
usage: python3 -I scripts/hero_breeze_water.py assets-src/hero-sanctuary-clean.jpg <out-dir>"""
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB")
a = np.asarray(im).astype(np.float32)
H, W = a.shape[:2]
r, g, b = a[..., 0], a[..., 1], a[..., 2]
L = a @ np.array([0.299, 0.587, 0.114], np.float32)
yy, xx = np.mgrid[0:H, 0:W]
grow = lambda m, n: np.asarray(Image.fromarray(m.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(n))) > 0

def box(x, rad, ax):
    c = np.cumsum(np.pad(x, [(rad + 1, rad) if i == ax else (0, 0) for i in range(x.ndim)], mode="edge"), ax)
    n = x.shape[ax]
    return (np.take(c, range(2 * rad + 1, 2 * rad + 1 + n), ax) - np.take(c, range(0, n), ax)) / (2 * rad + 1)

def blur(x, ry, rx=None):
    for _ in range(3):
        x = box(box(x, ry, 0), ry if rx is None else rx, 1)
    return x

# ── Leaves + twigs ──
zone = (yy < 270) & (xx > 700) & (xx < 1330)   # stop before the gold wall art (also low-blue)
leaves = zone & (b < g * 0.45) & (g > 18)          # leaves have almost no blue; walls b≈g, lit pillar b≈.5g
near = grow(leaves, 31)
sh = lambda x, dy, dx: np.roll(np.roll(x, dy, 0), dx, 1)
thin = lambda d, n: (L < sh(L, d * n, (1 - d) * n) - 12) & (L < sh(L, -d * n, -(1 - d) * n) - 12)
twig = zone & near & (thin(0, 4) | thin(1, 4))         # darker than BOTH sides: a line, not the pillar's edge
cut = grow(leaves | twig, 3)
alpha = np.asarray(Image.fromarray(cut.astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(0.7)), np.float32) / 255

# Background behind the leaves: the wall and light pillar are vertical, so fill along columns only —
# this keeps the pillar's edge sharp instead of smearing dark wall into the light.
hole = grow(cut, 15).astype(np.float32); keep = 1 - hole
fill = np.stack([blur(a[..., c] * keep, 45, 1) for c in range(3)], -1) / np.maximum(blur(keep, 45, 1), 1e-4)[..., None]
holes_left = blur(keep, 45, 1) < 0.02                  # columns with no data nearby: fall back to a wide fill
wide = np.stack([blur(a[..., c] * keep, 20) for c in range(3)], -1) / np.maximum(blur(keep, 20), 1e-4)[..., None]
fill = np.where(holes_left[..., None], wide, fill)
# Apply the fill only under the overlay's own footprint: at rest it is fully covered (no halo), and the
# breeze only ever exposes a hairline of it.
under = np.asarray(Image.fromarray(grow(cut, 5).astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(1)), np.float32)[..., None] / 255
bg = a * (1 - under) + fill * under
bg += np.random.default_rng(3).normal(0, 1.2, bg.shape) * under
Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8)).save(f"{out}/hero-sanctuary-final.jpg", quality=95)

# Split into 3 pieces at the emptiest columns, so each sways on its own without cutting through a leaf.
col = cut.sum(0)
c1 = 860 + int(np.argmin(col[860:960])); c2 = 1010 + int(np.argmin(col[1010:1110]))
pieces = {}
for i, (x0, x1) in enumerate([(0, c1), (c1, c2), (c2, W)]):
    m = alpha.copy(); m[:, :x0] = 0; m[:, x1:] = 0
    ys, xs = np.nonzero(m > 0.01)
    bx0, by0, bx1, by1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    rgba = np.dstack([a, m * 255]).astype(np.uint8)[by0:by1, bx0:bx1]
    Image.fromarray(rgba, "RGBA").save(f"{out}/hero-leaves-{i}.png", optimize=True)
    pieces[i] = dict(left=round(bx0 / W * 100, 3), top=round(by0 / H * 100, 3), width=round((bx1 - bx0) / W * 100, 3),
                     height=round((by1 - by0) / H * 100, 3), cutCol=int(x0))
print(json.dumps(pieces))

# ── Water ──
water = Image.new("L", (W, H), 0)
edge = [(0, 727), (612, 727), (640, 735), (730, 742), (850, 760), (950, 780), (1050, 805), (1150, 830), (1230, 855),
        (1290, 875), (1340, 900)]                      # follows the platform's gold-lit curve
ImageDraw.Draw(water).polygon(edge + [(0, 900)], fill=255)
w = np.asarray(water) > 0
lotus = (yy > 750) & (yy < 840) & (xx < 520) & (((g > b * 1.25) & (g > 55)) | (L > 150))
w &= ~grow(lotus, 9)
wm = Image.fromarray(w.astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(2))
rgba = Image.new("RGBA", (W, H), (0, 0, 0, 0)); rgba.putalpha(wm)
rgba.save(f"{out}/hero-water-mask.png", optimize=True)
