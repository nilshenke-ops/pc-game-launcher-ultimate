"""The app logo ("Nexus-Knoten"): a glowing N whose four corners are nodes, cyan -> violet on a dark plate.

Drawn with Pillow only, so the icons can be rebuilt reproducibly on any PC. The vector original is
web/public/icons/logo.svg; keep the numbers here in step with it (both use a 512 x 512 grid).
Used by make-icons.py (Windows/PWA) and make-android-icon.py.
"""
from PIL import Image, ImageDraw, ImageFilter

CYAN, VIOLET = (34, 211, 238), (167, 139, 250)
NODE = (236, 254, 255, 255)
PLATE_TOP, PLATE_BOTTOM = (17, 26, 51), (7, 11, 22)
# The N on the 512 grid: left bar up, diagonal down, right bar up.
N_POINTS = [(160, 356), (160, 156), (352, 356), (352, 156)]
N_WIDTH, NODE_R = 58, 19


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def diagonal(size, c0=CYAN, c1=VIOLET):
    """Top-left c0 -> bottom-right c1."""
    row = Image.linear_gradient("L").rotate(90).resize((size, size))  # 0 left -> 255 right
    col = Image.linear_gradient("L").resize((size, size))              # 0 top -> 255 bottom
    t = Image.blend(row, col, 0.5)
    out = Image.new("RGBA", (size, size))
    out.paste(Image.merge("RGB", [t.point(lambda v, i=i: int(c0[i] + (c1[i] - c0[i]) * v / 255)) for i in range(3)]))
    return out


def vertical(size, c0, c1):
    t = Image.linear_gradient("L").resize((size, size))
    out = Image.new("RGBA", (size, size))
    out.paste(Image.merge("RGB", [t.point(lambda v, i=i: int(c0[i] + (c1[i] - c0[i]) * v / 255)) for i in range(3)]))
    return out


def plate(s, radius, pad, rim=True):
    """Dark rounded plate (radius/pad in pixels; radius >= s/2 makes a circle) with a thin gradient rim."""
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    mask = Image.new("L", (s, s), 0)
    ImageDraw.Draw(mask).rounded_rectangle([pad, pad, s - 1 - pad, s - 1 - pad], radius=radius, fill=255)
    img.paste(vertical(s, PLATE_TOP, PLATE_BOTTOM), (0, 0), mask)
    if rim and pad > 0:
        ring = Image.new("L", (s, s), 0)
        w = max(1, round(s * 3 / 512))
        ImageDraw.Draw(ring).rounded_rectangle([pad, pad, s - 1 - pad, s - 1 - pad], radius=radius, outline=140, width=w)
        img.paste(diagonal(s), (0, 0), ring)
    return img


def draw_n(img, scale, cx=256, cy=256, glow=True, nodes=True):
    """Draws the N onto img (RGBA). scale: pixels per grid unit; (cx, cy): grid point placed at the image centre."""
    s = img.size[0]
    pts = [(s / 2 + (x - cx) * scale, s / 2 + (y - cy) * scale) for x, y in N_POINTS]
    w, r = N_WIDTH * scale, N_WIDTH * scale / 2
    mask = Image.new("L", (s, s), 0)
    d = ImageDraw.Draw(mask)
    d.line(pts, fill=255, width=round(w), joint="curve")
    for x, y in pts:
        d.ellipse([x - r, y - r, x + r, y + r], fill=255)
    # keep the gradient across the N itself, not across the whole canvas
    x0, y0, x1, y1 = pts[1][0] - r, pts[1][1] - r, pts[2][0] + r, pts[2][1] + r
    color = diagonal(round(x1 - x0)).resize((round(x1 - x0), round(y1 - y0)))
    layer = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    layer.paste(color, (round(x0), round(y0)))
    if glow:
        g = Image.new("RGBA", (s, s), (0, 0, 0, 0))
        g.paste(layer, (0, 0), mask)
        a = g.getchannel("A").point(lambda v: int(v * 0.55))
        g.putalpha(a)
        img.alpha_composite(g.filter(ImageFilter.GaussianBlur(14 * scale)))
    n = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    n.paste(layer, (0, 0), mask)
    img.alpha_composite(n)
    if nodes:
        d = ImageDraw.Draw(img)
        nr = NODE_R * scale
        for x, y in pts:
            d.ellipse([x - nr, y - nr, x + nr, y + nr], fill=NODE)
    return img
