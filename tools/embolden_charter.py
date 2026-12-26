#!/usr/bin/env python3
"""Draw the in-between weight of Charter (regular and italic) that body text uses.

Charter comes in 400 and 700 only, and the Chinese beside it is a SemiBold: the regular looks thin next
to it. The outlines are pushed outwards along their normals (the method of FreeType's
FT_Outline_EmboldenXY); the bold is not point-compatible, so interpolating isn't possible.
The licence (fonts/LICENSE-Charter.txt) allows modified copies; the family name says it is one.

Usage:  pip install fonttools brotli && python3 tools/embolden_charter.py [x-units] [y-units] [outdir]
"""
import math
import pathlib
import sys

from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates

FONTS = pathlib.Path(__file__).resolve().parent.parent / "themes/archie/static/fonts"


def embolden(points, ends, dx, dy):
    """Move every point outwards by dx/2, dy/2 (TrueType: filled on the right, clockwise outside)."""
    out, start = [], 0
    for end in ends:
        contour = points[start:end + 1]
        n = len(contour)
        for i, (x, y) in enumerate(contour):
            # nearest different neighbours, so doubled points don't give a zero direction
            a = next((contour[(i - k) % n] for k in range(1, n) if contour[(i - k) % n] != (x, y)), (x, y))
            b = next((contour[(i + k) % n] for k in range(1, n) if contour[(i + k) % n] != (x, y)), (x, y))
            ix, iy, ox, oy = x - a[0], y - a[1], b[0] - x, b[1] - y
            li, lo = math.hypot(ix, iy) or 1, math.hypot(ox, oy) or 1
            ix, iy, ox, oy = ix / li, iy / li, ox / lo, oy / lo
            d = 1 + ix * ox + iy * oy                      # 1 + cos of the turn
            if d > 0.12:                                   # mitre; sharp turns are held at the point's length
                sx, sy = -(iy + oy) / d, (ix + ox) / d
                m = max(1, math.hypot(sx, sy) / 1.6)
                shorter = min(li, lo)
                m = max(m, math.hypot(sx * dx, sy * dy) / 2 / max(shorter, 1) if shorter < 6 else 1)
                sx, sy = sx / m, sy / m
            else:
                sx = sy = 0
            out.append((x + sx * dx / 2, y + sy * dy / 2))
        start = end + 1
    return out


def make(source, target, dx, dy):
    font = TTFont(source)
    glyf, hmtx = font["glyf"], font["hmtx"]
    for name in font.getGlyphOrder():
        g = glyf[name]
        advance, _ = hmtx[name]
        if g.numberOfContours > 0:
            pts = embolden(list(g.coordinates), g.endPtsOfContours, dx, dy)
            g.coordinates = GlyphCoordinates([(round(x + dx / 4), round(y)) for x, y in pts])
            g.recalcBounds(glyf)
        if advance and name not in ("space", "nbspace", "uni00A0"):
            advance += round(dx / 2)
        hmtx[name] = (advance, getattr(g, "xMin", 0) or 0)
    font["OS/2"].usWeightClass = 500
    for record in font["name"].names:
        if record.nameID in (1, 3, 4, 16):
            record.string = record.toUnicode() + " Medium (modified)"
        elif record.nameID == 6:
            record.string = record.toUnicode() + "-MediumModified"
    for tag in ("fpgm", "prep", "cvt ", "gasp", "hdmx", "LTSH", "VDMX"):   # hints no longer fit
        if tag in font:
            del font[tag]
    for name in font.getGlyphOrder():
        if hasattr(glyf[name], "program"):
            glyf[name].program.fromBytecode(b"")
    font.flavor = "woff2"
    font.save(target)
    print(f"{target.name}: {target.stat().st_size // 1024} KB")


if __name__ == "__main__":
    dx, dy = (float(a) for a in (sys.argv[1:3] or (18, 10)))
    out = pathlib.Path(sys.argv[3]) if len(sys.argv) > 3 else FONTS
    for style in ("", "-italic"):
        make(FONTS / f"charter-400{style}.woff2", out / f"charter-500{style}.woff2", dx, dy)
