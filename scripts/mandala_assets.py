"""From the cleaned hero artwork: (1) erase the baked-in static circle/lotus geometry behind the figure,
(2) export a mask that hides the live mandala layer wherever the figure or the platform sits in front.
usage: python3 -I scripts/mandala_assets.py assets-src/hero-sanctuary.jpg <out-dir>"""
import sys
from collections import deque
import numpy as np
from PIL import Image, ImageFilter

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB")
a = np.asarray(im).astype(np.float32)
H, W = a.shape[:2]
CX, CY, R = 972, 442, 268          # halo centre and erase radius (1600×900 coords)
PLATFORM_Y = 688                    # platform top edge: mandala never goes below it

# Figure silhouette: dark pixels in the figure's box, largest component, holes (chakras) filled.
x0, y0, x1, y1 = 820, 380, 1180, PLATFORM_Y + 4
L = a[y0:y1, x0:x1] @ np.array([0.299, 0.587, 0.114], np.float32)
dark = L < 100
seen = np.zeros_like(dark)
best = None
start = (560 - y0, 955 - x0)   # a point on the torso, left of the spine
q = deque([start]); seen[start] = True; comp = []
while q:
    y, x = q.popleft(); comp.append((y, x))
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        ny, nx = y + dy, x + dx
        if 0 <= ny < dark.shape[0] and 0 <= nx < dark.shape[1] and dark[ny, nx] and not seen[ny, nx]:
            seen[ny, nx] = True; q.append((ny, nx))
fig = np.zeros_like(dark); ys, xs = zip(*comp); fig[ys, xs] = True
# fill holes: flood the background from the border; whatever is unreached and not figure is a hole
outside = np.zeros_like(dark); q = deque()
for y in range(fig.shape[0]):
    for x in (0, fig.shape[1] - 1):
        if not fig[y, x]: outside[y, x] = True; q.append((y, x))
for x in range(fig.shape[1]):
    for y in (0, fig.shape[0] - 1):
        if not fig[y, x] and not outside[y, x]: outside[y, x] = True; q.append((y, x))
while q:
    y, x = q.popleft()
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        ny, nx = y + dy, x + dx
        if 0 <= ny < fig.shape[0] and 0 <= nx < fig.shape[1] and not fig[ny, nx] and not outside[ny, nx]:
            outside[ny, nx] = True; q.append((ny, nx))
figure = np.zeros((H, W), bool); figure[y0:y1, x0:x1] = ~outside

# (1) Erase old geometry: median removes thin lines/dots but keeps the mountain and light-beam edges.
yy, xx = np.mgrid[0:H, 0:W]
region = (np.hypot(xx - CX, yy - CY) < R) & (yy < PLATFORM_Y) & ~figure
med = np.asarray(im.filter(ImageFilter.MedianFilter(15)).filter(ImageFilter.GaussianBlur(1.5)), np.float32)
soft = np.asarray(Image.fromarray((region * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3)), np.float32)[..., None] / 255
soft *= ~figure[..., None]
clean = a * (1 - soft) + med * soft
clean += np.random.default_rng(2).normal(0, 1.2, clean.shape) * soft   # keep grain consistent
Image.fromarray(np.clip(clean, 0, 255).astype(np.uint8)).save(f"{out}/hero-sanctuary-clean.jpg", quality=95)

# (2) Mask: opaque = mandala visible. Hidden on the figure (slightly grown) and below the platform edge.
# Leaves hang in front of the halo: green-dominant pixels in the upper area, grown a little.
r_, g_, b_ = a[..., 0], a[..., 1], a[..., 2]
leaves = np.asarray(Image.fromarray(((yy < 300) & (b_ < g_ * 0.45) & (g_ > 30) & (r_ < g_ * 1.4)).astype(np.uint8) * 255)
                    .filter(ImageFilter.MaxFilter(5)), np.uint8) > 0
keep = ~figure & ~leaves & (yy < PLATFORM_Y)
m = Image.fromarray((keep * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
rgba = Image.new("RGBA", (W, H), (0, 0, 0, 0)); rgba.putalpha(m)
rgba.save(f"{out}/hero-mandala-mask.png", optimize=True)
print("figure px", int(figure.sum()))
