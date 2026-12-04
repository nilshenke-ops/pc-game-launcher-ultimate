"""Generates the app icon (Windows .ico and PWA PNGs) from code so it can be rebuilt reproducibly.

The look is the "Nexus-Knoten" logo, see scripts/nexus_logo.py and web/public/icons/logo.svg.
Usage: python3 scripts/make-icons.py   (needs Pillow)
"""
import os
from PIL import Image
from nexus_logo import plate, draw_n

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def render(size, maskable=False):
    s = size * 4
    if maskable:
        # full-bleed plate; the N shrinks into the safe zone (inner 80 %)
        img = plate(s, radius=0, pad=0, rim=False)
        draw_n(img, scale=s / 512 * 0.78)
    else:
        img = plate(s, radius=round(s * 116 / 512), pad=round(s * 8 / 512))
        draw_n(img, scale=s / 512)
    return img.resize((size, size), Image.LANCZOS)


def main():
    pub = os.path.join(ROOT, "web", "public", "icons")
    os.makedirs(pub, exist_ok=True)
    render(192).save(os.path.join(pub, "icon-192.png"))
    render(512).save(os.path.join(pub, "icon-512.png"))
    render(512, maskable=True).save(os.path.join(pub, "maskable-512.png"))
    render(180).save(os.path.join(pub, "apple-touch-icon.png"))
    render(64).save(os.path.join(pub, "favicon-64.png"))
    # each .ico size drawn on its own so the small ones stay sharp
    sizes = [16, 24, 32, 48, 64, 128, 256]
    frames = [render(n) for n in sizes]
    frames[-1].save(os.path.join(ROOT, "companion", "src", "Companion.Windows", "app.ico"), sizes=[(n, n) for n in sizes], append_images=frames[:-1])
    print("Icons erzeugt.")


if __name__ == "__main__":
    main()
