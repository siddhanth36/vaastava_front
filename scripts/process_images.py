"""Download source photography (Unsplash licence + Vaastava's own portraits) and
emit responsive WebP sets into public/images plus a manifest with dominant colours."""
import json, pathlib, subprocess, sys
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "assets-src"
OUT = ROOT / "public" / "images"
UNSPLASH = "https://images.unsplash.com/photo-{id}?w=2600&q=85&fm=jpg"
VAASTAVA = "https://vaastava.com/wp-content/uploads/2024/01/{id}"

# key: (source, id, credit page)
IMAGES = {
    "hero-residence":   ("u", "1723110994499-df46435aa4b3", "https://unsplash.com/photos/hmlP-v0vJ5o"),
    "veranda":          ("u", "1582610191340-fa501e6e5040", "https://unsplash.com/photos/pm3vGgDnb3o"),
    "living-window":    ("u", "1724582586529-62622e50c0b3", "https://unsplash.com/photos/vIbxvHj9m9g"),
    "living-view":      ("u", "1758565811178-6341e9999f48", "https://unsplash.com/photos/aDtv0uDomA0"),
    "office-loft":      ("u", "1497366811353-6870744d04b2", "https://unsplash.com/photos/eHD8Y1Znfpk"),
    "warm-room":        ("u", "1768836180167-6d4a25c421b2", "https://unsplash.com/photos/6fA3wftnmGc"),
    "office-glass":     ("u", "1765371514743-45bd8e6c0a28", "https://unsplash.com/photos/B74lBYC3PXI"),
    "warehouse":        ("u", "1772305336606-989a457ffbae", "https://unsplash.com/photos/NADTQRbS0s4"),
    "jali-interior":    ("u", "1711963225994-e34c729579f9", "https://unsplash.com/photos/91-cEibWbvk"),
    "brick-jali":       ("u", "1711963224486-99a19022f305", "https://unsplash.com/photos/yJlnlQ3Qm7k"),
    "stair":            ("u", "1711963224442-f6eb1329e8c6", "https://unsplash.com/photos/eWf6dPr2cAg"),
    "courtyard":        ("u", "1689958270296-0874646defbf", "https://unsplash.com/photos/ieCLoYNmhvY"),
    "light-wall":       ("u", "1646092970097-63189b03f9de", "https://unsplash.com/photos/ADMBRR2RKu4"),
    "concrete-light":   ("u", "1521811628991-7a3ea581f7d1", "https://unsplash.com/photos/PrZw3_3xUxI"),
    "factory-exterior": ("u", "1780417819796-c28f3951a39c", "https://unsplash.com/photos/RUzB3yHxM3E"),
    "factory-facade":   ("u", "1780417803757-0e4f79aa7d18", "https://unsplash.com/photos/PEuJ_3K9dxY"),
    "commercial":       ("u", "1758448721134-1798533ae917", "https://unsplash.com/photos/fhD2TTSWfG0"),
    "consultant-bandhgala": ("v", "4B_08654.jpg", "vaastava.com"),
    "consultant-kurta":     ("v", "4B_08665.jpg", "vaastava.com"),
    "consultant-blazer":    ("v", "4B_08711a1-scaled.jpg", "vaastava.com"),
    "consultant-walk":      ("v", "4B_08709a.jpg", "vaastava.com"),
    "consultant-speaking":  ("v", "4B_08678.jpg", "vaastava.com"),
}
WIDTHS = [640, 1080, 1600, 2400]

def fetch(key, kind, ident):
    dest = SRC / f"{key}.jpg"
    if dest.exists() and dest.stat().st_size > 10_000:
        return dest
    url = (UNSPLASH if kind == "u" else VAASTAVA).format(id=ident)
    subprocess.run(["curl", "-sSL", "-m", "60", "-A", "Mozilla/5.0", url, "-o", str(dest)], check=True)
    return dest

def main():
    SRC.mkdir(exist_ok=True); OUT.mkdir(parents=True, exist_ok=True)
    manifest = {}
    for key, (kind, ident, credit) in IMAGES.items():
        im = Image.open(fetch(key, kind, ident)).convert("RGB")
        w, h = im.size
        widths = [x for x in WIDTHS if x < w] + [min(w, WIDTHS[-1])]
        widths = sorted(set(widths))
        for tw in widths:
            r = im.resize((tw, round(h * tw / w)), Image.LANCZOS)
            r.save(OUT / f"{key}-{tw}.webp", "WEBP", quality=74, method=6)
        c = im.resize((1, 1), Image.BOX).getpixel((0, 0))
        manifest[key] = {"w": w, "h": h, "widths": widths,
                         "color": "#%02x%02x%02x" % c, "credit": credit}
        print(key, w, h, widths)
    (ROOT / "src" / "data").mkdir(parents=True, exist_ok=True)
    (ROOT / "src" / "data" / "images.json").write_text(json.dumps(manifest, indent=1))

if __name__ == "__main__":
    main()
