"""Gold sacred-geometry mandala (placeholder until the client's reference artwork is supplied).
Writes public/images/hero-mandala.svg (full line art) and hero-mandala-hi.svg (lines that catch the shimmer)."""
import math, pathlib
OUT = pathlib.Path(__file__).resolve().parent.parent / "public" / "images"
P = lambda r, deg: (r * math.cos(math.radians(deg - 90)), r * math.sin(math.radians(deg - 90)))
f = lambda v: f"{v:.1f}"

def circle(r, cx=0, cy=0, w=1.4, o=1, dash=None):
    d = f' stroke-dasharray="{dash}" stroke-linecap="round"' if dash else ""
    return f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}" stroke-width="{w}" stroke-opacity="{o}"{d}/>'

def petals(n, r0, r1, spread, w=1.3, o=1, off=0, bulge=1.0):
    out = []
    for i in range(n):
        a = off + i * 360 / n
        (x0, y0), (x1, y1), (tx, ty) = P(r0, a - spread), P(r0, a + spread), P(r1, a)
        (c0x, c0y), (c1x, c1y) = P(r0 + (r1 - r0) * 0.55 * bulge, a - spread * 1.1), P(r0 + (r1 - r0) * 0.55 * bulge, a + spread * 1.1)
        out.append(f'M{f(x0)} {f(y0)}Q{f(c0x)} {f(c0y)} {f(tx)} {f(ty)}Q{f(c1x)} {f(c1y)} {f(x1)} {f(y1)}')
    return f'<path d="{"".join(out)}" stroke-width="{w}" stroke-opacity="{o}"/>'

def star(n, k, r, w=1.2, o=1, off=0):
    pts = [P(r, off + i * 360 / n) for i in range(n)]
    d, seen = [], set()
    for s in range(math.gcd(n, k)):
        i = s; d.append(f"M{f(pts[i][0])} {f(pts[i][1])}")
        while True:
            i = (i + k) % n; d.append(f"L{f(pts[i][0])} {f(pts[i][1])}")
            if i == s: break
    return f'<path d="{"".join(d)}" stroke-width="{w}" stroke-opacity="{o}"/>'

def spokes(n, r0, r1, w=1, o=1, off=0):
    d = "".join(f"M{f(P(r0, off + i * 360 / n)[0])} {f(P(r0, off + i * 360 / n)[1])}L{f(P(r1, off + i * 360 / n)[0])} {f(P(r1, off + i * 360 / n)[1])}" for i in range(n))
    return f'<path d="{d}" stroke-width="{w}" stroke-opacity="{o}"/>'

def flower_of_life(r):
    out = [circle(r, w=1.1, o=.9)]
    for ring in (1, 2):
        for i in range(6):
            for j in range(ring):
                a, b = P(r * ring, i * 60), P(r * ring, (i + 1) * 60)
                t = j / ring
                out.append(circle(r, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, w=1.1, o=.85))
    return "".join(out) + circle(3 * r, w=1.6)

def svg(body, stroke):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-500 -500 1000 1000" fill="none">'
            f'<defs><radialGradient id="g" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="500">'
            f'<stop offset="0" stop-color="#fff3d6"/><stop offset=".45" stop-color="#ecd29d"/>'
            f'<stop offset=".8" stop-color="#e0b070"/><stop offset="1" stop-color="#e8955a"/></radialGradient></defs>'
            f'<g stroke="{stroke}" stroke-linejoin="round">{body}</g></svg>')

full = "".join([
    circle(492, w=2), circle(476, w=2.4, o=.9, dash="0 10"), circle(458, w=1.2, o=.7),
    spokes(72, 458, 492, w=.9, o=.55),
    "".join(circle(7, *P(475, i * 30 + 15), w=1.2) for i in range(12)),
    petals(32, 330, 458, 5.4, w=1.3, o=.9),
    petals(16, 330, 448, 11, w=1, o=.6, off=11.25, bulge=1.25),
    circle(330, w=1.8), circle(318, w=2, o=.8, dash="0 8"),
    star(12, 5, 318, w=1.1, o=.75), star(12, 5, 318, w=1, o=.45, off=15),
    circle(300, w=1.2, o=.7),
    petals(16, 186, 300, 11, w=1.4), petals(16, 186, 270, 6, w=1, o=.7, off=11.25),
    star(8, 3, 186, w=1.1, o=.7), circle(186, w=1.6),
    flower_of_life(58),
    circle(14, w=1.5), circle(4, w=3),
])
hi = "".join([petals(32, 330, 458, 5.4, w=2.2), circle(330, w=2.4), petals(16, 186, 300, 11, w=2.2),
              star(12, 5, 318, w=1.8), circle(186, w=2.2), circle(492, w=2.6)])
(OUT / "hero-mandala.svg").write_text(svg(full, "url(#g)"))
(OUT / "hero-mandala-hi.svg").write_text(svg(hi, "#fffaf0"))
print("ok")
