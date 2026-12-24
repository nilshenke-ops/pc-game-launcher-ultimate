#!/usr/bin/env python3
"""Builds the extra font files of ABSAUFEN! from free fonts (SIL Open Font License).

  python3 fonts.py <folder with the unpacked @expo-google-fonts packages>

Needs fonttools and brotli. Latin and Cyrillic files hold the whole alphabet, so names of
players look right too. The Asian ones hold only the characters the texts use (plus kana and
common marks); anything else falls back to the fonts of the device.
Writes fonts.json with the characters that are really inside, for tests/fonts.test.ts.
"""
import hashlib, json, pathlib, shutil, sys
from fontTools import subset
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent.parent / "public/absaufen/fonts"
TEXTS = HERE.parent.parent / "src/absaufen/client/i18n"
SRC = pathlib.Path(sys.argv[1])

def ttf(package, weight="400Regular"):
    return next((SRC / package / weight).glob("*.ttf"))

def used(lang):
    return {ord(c) for c in (TEXTS / f"{lang}.ts").read_text("utf8") if ord(c) > 0x2E7F}

LATIN = set(range(0x100, 0x250)) | set(range(0x1E00, 0x1F00)) | {0x2C7, 0x2D8, 0x2D9, 0x2DA, 0x2DB, 0x2DC, 0x2DD, 0x20BA, 0x201E, 0x201A}
CYRILLIC = set(range(0x400, 0x530)) | {0x2116, 0x20B4, 0x20BD}
KANA = set(range(0x3000, 0x3100)) | set(range(0xFF00, 0xFFF0))
NAMES = {ord(c) for c in "Українська Русский 日本語 한국어 简体中文" if c != " "}

def add_capital_dotted_i(font):
    """Atkinson Hyperlegible has no \u0130, which Turkish needs: its own I with the dot of its own \u0116."""
    cmap, glyf = font.getBestCmap(), font["glyf"]
    if 0x130 in cmap: return
    pen = TTGlyphPen(font.getGlyphSet()); i, e = cmap[ord("I")], cmap[0x116]
    dot = next(c for c in glyf[e].components if c.glyphName != cmap[ord("E")])
    box = glyf[dot.glyphName]; middle = font["hmtx"][i][0] / 2
    pen.addComponent(i, (1, 0, 0, 1, 0, 0)); pen.addComponent(dot.glyphName, (1, 0, 0, 1, round(middle - (box.xMin + box.xMax) / 2), dot.y))
    name = "Idotaccent"; font.setGlyphOrder(font.getGlyphOrder() + [name]); glyf[name] = pen.glyph(); glyf[name].recalcBounds(glyf); font["hmtx"][name] = font["hmtx"][i]
    for t in font["cmap"].tables:
        if t.isUnicode(): t.cmap[0x130] = name

JOBS = [
    ("latin", ttf("atkinson-hyperlegible"), LATIN), ("latin-bold", ttf("atkinson-hyperlegible", "700Bold"), LATIN), ("latin-display", ttf("limelight"), LATIN),
    ("cyrillic", ttf("noto-sans"), CYRILLIC), ("cyrillic-bold", ttf("noto-sans", "700Bold"), CYRILLIC), ("cyrillic-display", ttf("yeseva-one"), CYRILLIC),
]
for lang, text, display, more in (("ja", "noto-sans-jp", "kaisei-decol", KANA), ("ko", "noto-sans-kr", "black-han-sans", {0x3001, 0x3002}), ("zh-Hans", "noto-sans-sc", "zcool-xiaowei", set(range(0x3000, 0x3012)) | set(range(0xFF00, 0xFF5F)))):
    need = used(lang) | more
    JOBS += [(lang, ttf(text), need), (f"{lang}-bold", ttf(text, "700Bold"), need), (f"{lang}-display", ttf(display, "700Bold" if display == "kaisei-decol" else "400Regular"), need)]
# The language list shows every language in its own script before any of its fonts are loaded.
JOBS += [("names-cyrillic", ttf("noto-sans"), NAMES), ("names-ja", ttf("noto-sans-jp"), {ord(c) for c in "日本語"}), ("names-ko", ttf("noto-sans-kr"), {ord(c) for c in "한국어"}), ("names-zh", ttf("noto-sans-sc"), {ord(c) for c in "简体中文"})]

def ranges(points):
    out = []
    for p in sorted(points):
        if out and p == out[-1][1] + 1: out[-1][1] = p
        else: out.append([p, p])
    return [f"{a:X}" if a == b else f"{a:X}-{b:X}" for a, b in out]

def note(name):
    f = OUT / f"{name}.woff2"
    return {"sha256": hashlib.sha256(f.read_bytes()).hexdigest(), "ranges": ranges(TTFont(f).getBestCmap())}

if __name__ == "__main__":
    o = subset.Options(); o.flavor = "woff2"; o.hinting = False; o.layout_features = ["kern", "liga", "locl", "ccmp", "mark", "mkmk"]; o.notdef_outline = False; o.name_IDs = [0, 1, 2, 4, 6, 13, 14]
    for name, src, points in JOBS:
        font = subset.load_font(str(src), o)
        if name in ("latin", "latin-bold"): add_capital_dotted_i(font)
        s = subset.Subsetter(o); s.populate(unicodes=points); s.subset(font)
        for r in font["name"].names:  # some of these fonts reserve their name for the unchanged original
            if r.nameID in (1, 4, 6): r.string = f"Absaufen {name}".replace(" ", "" if r.nameID == 6 else " ")
        subset.save_font(font, str(OUT / f"{name}.woff2"), o)
        print(f"{name:18} {len(font.getBestCmap()):5} characters {(OUT / f'{name}.woff2').stat().st_size / 1024:7.1f} KB")
    for package, name in (("noto-sans", "Noto-Sans"), ("noto-sans-jp", "Noto-Sans-JP"), ("noto-sans-kr", "Noto-Sans-KR"), ("noto-sans-sc", "Noto-Sans-SC"), ("yeseva-one", "Yeseva-One"), ("kaisei-decol", "Kaisei-Decol"), ("black-han-sans", "Black-Han-Sans"), ("zcool-xiaowei", "ZCOOL-XiaoWei")):
        shutil.copy(SRC / package / "LICENSE_FONT", OUT / f"LICENSE-{name}.txt")
    names = ["text", "text-bold", "display"] + [j[0] for j in JOBS]
    (HERE / "fonts.json").write_text(json.dumps({n: note(n) for n in names}, indent=1) + "\n")
