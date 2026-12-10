"""Draws the Android launcher icon from code – same look as the PC/PWA icon (scripts/make-icons.py, "Nexus-Knoten").

Output goes straight into android/app/src/main/res:
  mipmap-<density>/ic_launcher.png             the normal symbol (older launchers, app info)
  mipmap-<density>/ic_launcher_round.png       the round variant
  mipmap-<density>/ic_launcher_foreground.png  the N on top of the dark background (adaptive icon, Android 8+)
The adaptive background and the themed (monochrome) N are vectors in drawable/.

Usage: python3 scripts/make-android-icon.py   (needs Pillow)
"""
import os
from PIL import Image
from nexus_logo import plate, draw_n

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES = os.path.join(ROOT, "android", "app", "src", "main", "res")
DENSITIES = {"mdpi": 1.0, "hdpi": 1.5, "xhdpi": 2.0, "xxhdpi": 3.0, "xxxhdpi": 4.0}


def icon(size, round_shape=False):
    s = size * 4
    if round_shape:
        img = plate(s, radius=s // 2, pad=round(s * 0.02))
        draw_n(img, scale=s / 512 * 0.9)
    else:
        img = plate(s, radius=round(s * 116 / 512), pad=round(s * 8 / 512))
        draw_n(img, scale=s / 512)
    return img.resize((size, size), Image.LANCZOS)


def foreground(size):
    """Only the N; launchers mask the 108 canvas, so it stays well inside the safe circle (66 of 108)."""
    s = size * 4
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    draw_n(img, scale=s / 108 * 0.16)
    return img.resize((size, size), Image.LANCZOS)


def main():
    for density, factor in DENSITIES.items():
        folder = os.path.join(RES, "mipmap-" + density)
        os.makedirs(folder, exist_ok=True)
        icon(round(48 * factor)).save(os.path.join(folder, "ic_launcher.png"))
        icon(round(48 * factor), round_shape=True).save(os.path.join(folder, "ic_launcher_round.png"))
        foreground(round(108 * factor)).save(os.path.join(folder, "ic_launcher_foreground.png"))
        print(density, "geschrieben")


if __name__ == "__main__":
    main()
