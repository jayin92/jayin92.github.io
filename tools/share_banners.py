#!/usr/bin/env python3
"""Draw the picture a post shows when its link is shared (X, LINE, Discord…): assets/share/<post>.jpg for
the Chinese version, <post>.en.jpg for the English one, 1200×630. partials/share-banner.html puts it in
og:image.

The post's picture is the banner, and the title sits on the picture's own color. Which picture: the one in
data/share.toml, else the one the home list shows (partials/cover.html). How it's drawn (`kind`):
  page    its border is one color (a diagram on white): the whole banner takes that color
  bleed   a photograph or artwork (JPEG, WebP) ≥1000px wide: fills the right side and melts into the color of its left edge
  frame   anything else (a screenshot, a small picture): whole, with a thin border, on the blog's white page
  bear    no picture: the bear

CI runs this before every build (.github/workflows/hugo.yml), after subset_fonts.py, non-fatally: a post
whose banner fails keeps the committed one, and one without any falls back to its first picture.

Usage:  pip install Pillow PyYAML numpy fonttools brotli budoux && python3 tools/share_banners.py [post …]
"""
import io
import pathlib
import re
import sys
import tomllib
import unicodedata

import numpy as np
import yaml
from fontTools.ttLib import TTFont
from PIL import Image, ImageColor, ImageDraw, ImageFont, ImageOps

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "assets/share"
FONTS = ROOT / "themes/archie/static/fonts"

W, H, MARGIN = 1200, 630, 56
TOP = 134       # the title goes between these two. X lays the post's title over the bottom of the picture
BOTTOM = 500    # as a dark strip; on a phone it takes the lowest fifth
INK, PAGE, LINE = "#1f2328", "#ffffff", "#e4e7ea"   # as in css/look.css
SIZES = range(72, 29, -1)
LATIN = re.compile(r"[\u0020-\u007e\u00a1-\u00b6\u00b8-\u024f]")   # as `Body Latin ZH` in css/fonts.css


class Face:
    """One of the site's webfonts, which Pillow reads once unpacked from woff2."""
    def __init__(self, name):
        font = TTFont(FONTS / name)
        self.chars = font.getBestCmap()
        font.flavor = None
        buffer = io.BytesIO()
        font.save(buffer)
        self.data, self.sizes = buffer.getvalue(), {}

    def at(self, size):
        if size not in self.sizes:
            self.sizes[size] = ImageFont.truetype(io.BytesIO(self.data), size)
        return self.sizes[size]


CHARTER, CHARTER_REGULAR = Face("charter-700.woff2"), Face("charter-400.woff2")
SERIF_TC = Face("noto-serif-tc-700.woff2")


# ---- posts ----

def front_matter(path):
    text = path.read_text(encoding="utf-8")
    found = re.match(r"---\n(.*?)\n---\n?(.*)", text, re.S)
    return yaml.safe_load(found[1]), found[2]


def image_path(src):
    path = ROOT / "content" / src.lstrip("/")
    return path if src.startswith("/image/") and path.exists() else None


def pick_picture(post, files, share, covers):
    """(path or None, options of data/share.toml); files: this language's first."""
    options = share.get(post, {})
    if "picture" in options:
        return (image_path(options["picture"]) if options["picture"] else None), options
    for key in ("cover", "teaser"):
        for meta, _ in files:
            if meta.get(key) and image_path(meta[key]):
                return image_path(meta[key]), options
    if post in covers:
        return (image_path(covers[post]) if covers[post] else None), options
    for src in re.findall(r"/image/[^\"'\s)<>]+\.(?i:jpe?g|webp)", files[0][1]):
        path = image_path(src)
        if path and open_picture(path).width >= 1000:
            return path, options
    return None, options


def open_picture(path):
    image = ImageOps.exif_transpose(Image.open(path)).convert("RGBA")
    return Image.alpha_composite(Image.new("RGBA", image.size, "white"), image).convert("RGB")


# ---- text ----

def drawable(title):
    """The title without emoji and other symbols that neither font has."""
    kept = "".join(c for c in title if ord(c) in CHARTER.chars or ord(c) in SERIF_TC.chars
                   or unicodedata.category(c) not in ("So", "Sk", "Cf", "Mn", "Me"))
    return " ".join(kept.split())


def runs(text, size, chinese):
    """Split text into (piece, font): Charter for Latin, 7% larger beside Chinese, Noto Serif TC for the rest."""
    for piece in re.findall(rf"{LATIN.pattern}+|(?:(?!{LATIN.pattern}).)+", text):
        face = CHARTER if LATIN.match(piece) else SERIF_TC
        missing = {c for c in piece if ord(c) not in face.chars}
        if missing:
            raise ValueError(f"no glyph for {''.join(sorted(missing))}")
        yield piece, face.at(round(size * 1.07) if chinese and face is CHARTER else size)


def width(text, size, chinese):
    return sum(font.getlength(piece) for piece, font in runs(text, size, chinese))


def pieces(title, chinese, whole_terms):
    """Where a line may end: after a space, and between Chinese phrases (BudouX). whole_terms: not between
    the words of an English term in a Chinese title."""
    words = re.findall(r"\S+\s*", title)
    if not chinese:
        return words
    import budoux
    parser = budoux.load_default_traditional_chinese_parser()
    found = []
    for word in words:
        for phrase in parser.parse(word):
            if whole_terms and found and re.search(r"[A-Za-z] $", found[-1]) and re.match(r"[A-Za-z]", phrase):
                found[-1] += phrase
            else:
                found.append(phrase)
    return found


def break_cost(before, after, chinese):
    """How bad a line end is here: best where the title itself pauses."""
    if re.search(r"[:：，,、?？]\s*$", before) or re.match(r"[-|&]\s|\(", after):
        return -0.5
    if re.search(r"(^|\s)[-|&]\s*$", before):
        return 1
    if chinese:
        return 0.1 if before.endswith(" ") else 0.2
    return 0.1 if re.fullmatch(r"(?i)(a|an|and|at|by|for|from|in|my|of|on|or|the|to)\s*", before) else 0


def wrap(title, size, room, chinese, whole_terms):
    """(cost, lines): the best lines no wider than room: few, even, ending where the title pauses; None if a word is too
    long. A " - " or " | " that falls on a line end is left out."""
    parts = pieces(title, chinese, whole_terms)
    best = [(0, [])] + [None] * len(parts)   # (cost, lines) of the first n parts
    for end in range(1, len(parts) + 1):
        for start in range(end - 1, -1, -1):
            line = "".join(parts[start:end]).strip()
            if start:
                line = re.sub(r"^[-|]\s+", "", line)
            space = 1 - width(line, size, chinese) / room
            if space < 0:
                break
            if best[start]:
                cost = best[start][0] + 0.4 + space ** 2 * (0.5 if end == len(parts) else 1)
                if start:
                    cost += break_cost(parts[start - 1], parts[start], chinese)
                    if end == len(parts) and space > 0.5 and not re.search(r"\s", line):
                        cost += 0.4   # a short word alone on the last line
                if not best[end] or cost < best[end][0]:
                    best[end] = cost, best[start][1] + [line]
    return best[-1]


def set_title(title, chinese, room, by_hand=None):
    """(size, lines, leading): large, or a little smaller if the lines then break better."""
    leading = 1.28 if chinese else 1.18
    if by_hand and re.sub(r"[\s|-]", "", "".join(by_hand)) == re.sub(r"[\s|-]", "", title):
        for size in SIZES:
            if max(width(line, size, chinese) for line in by_hand) <= room and len(by_hand) * size * leading <= BOTTOM - TOP:
                return size, by_hand, leading
    best = None
    for whole_terms in ((True, False) if chinese else (False,)):
        for size in SIZES:
            found = wrap(title, size, room, chinese, whole_terms)
            if found and len(found[1]) * size * leading <= BOTTOM - TOP:
                cost = found[0] + 2.5 * (SIZES[0] - size) / SIZES[0] + max(0, 54 - size) / 10 + (0 if whole_terms or not chinese else 0.15)
                if not best or cost < best[0]:
                    best = cost, size, found[1]
    if best:
        return best[1], best[2], leading
    raise ValueError("title too long")


def draw_text(canvas, title_set, chinese, ink, mark=True):
    draw = ImageDraw.Draw(canvas)
    x = MARGIN
    if mark:
        small = bear(52)
        canvas.paste(small, (x, 37), small)
        x += small.width + 14
    draw.text((x, 78), "Jayinnn's Blog", font=CHARTER.at(32), fill=ink, anchor="ls")
    size, lines, leading = title_set
    y = TOP + (BOTTOM - TOP - len(lines) * size * leading) / 2 + size * 0.82
    for line in lines:
        x = MARGIN
        for piece, font in runs(line, size, chinese):
            draw.text((x, y), piece, font=font, fill=ink, anchor="ls")
            x += font.getlength(piece)
        y += size * leading


# ---- pictures ----

def bear(height):
    image = Image.open(ROOT / "themes/archie/static/android-chrome-512x512.png").convert("RGBA")
    image = image.crop(image.getbbox())
    return image.resize((round(image.width * height / image.height), height), Image.Resampling.LANCZOS)


def border_color(image):
    """(color of the picture's border, the part of the border that has it)"""
    small = np.asarray(image.resize((200, 200), Image.Resampling.BOX)).astype(float)
    edge = np.concatenate([small[:2].reshape(-1, 3), small[-2:].reshape(-1, 3), small[:, :2].reshape(-1, 3), small[:, -2:].reshape(-1, 3)])
    color = np.median(edge, 0)
    return color, (np.abs(edge - color).max(1) < 7).mean()


def kind_of(image, path):
    color, share = border_color(image)
    if share > 0.85:
        return "page"
    return "bleed" if image.width >= 1000 and path.suffix.lower() != ".png" else "frame"


def light(pixels):
    """Relative luminance (WCAG) of an array of colors."""
    c = np.asarray(pixels, float) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return c @ [0.2126, 0.7152, 0.0722]


def contrast(a, b):
    a, b = np.maximum(a, b), np.minimum(a, b)
    return (a + 0.05) / (b + 0.05)


def light_of(name):
    return light(np.array(ImageColor.getrgb(name)))


def ink_on(color):
    return INK if light(color) > 0.3 else PAGE


def smooth(values, reach):
    """A column of colors, blurred along its length."""
    kernel = np.exp(-0.5 * (np.arange(-3 * reach, 3 * reach + 1) / reach) ** 2)
    padded = np.pad(values, ((3 * reach, 3 * reach), (0, 0)), "reflect" if len(values) > 3 * reach else "edge")
    return np.stack([np.convolve(padded[:, i], kernel / kernel.sum(), "valid") for i in range(3)], 1)


def bleed(image, options, title_right):
    """The picture at full height on the right; its left edge's colors run on under the title. It starts
    further right if the title would be hard to read on it."""
    if "crop" in options:
        l, t, r, b = (v / 100 for v in options["crop"])
        image = image.crop((round(l * image.width), round(t * image.height), round(r * image.width), round(b * image.height)))
    fade = options.get("fade", 330)
    for start in range(options.get("start", 380), title_right + 10, 30):
        room = W - start
        scale = max(H / image.height, room / image.width)
        sized = image.resize((round(image.width * scale), round(image.height * scale)), Image.Resampling.LANCZOS)
        across, down = options.get("focus", (50, 50))
        x, y = round((sized.width - room) * across / 100), round((sized.height - H) * down / 100)
        picture = np.asarray(sized.crop((x, y, x + room, y + H))).astype(float)
        edge = smooth(picture[:, :max(8, fade // 3)].mean(1), 70)
        ink = ink_on(edge.mean(0))
        for _ in range(40):   # enough contrast for the title on the plain part, row by row
            weak = contrast(light(edge), light_of(ink)) < 6.5
            if not weak.any():
                break
            edge[weak] = edge[weak] * 0.96 if ink == PAGE else 255 - (255 - edge[weak]) * 0.96
        edge = smooth(edge, 40)
        canvas = np.repeat(edge[:, None, :], W, 1)
        canvas += np.random.default_rng(3).normal(0, 1.6, (H, W))[:, :, None]   # grain, or the blend shows bands
        part = np.clip(np.arange(room) / fade, 0, 1)
        part = (part * part * (3 - 2 * part))[None, :, None]
        canvas[:, start:] = canvas[:, start:] * (1 - part) + picture * part
        canvas = canvas.clip(0, 255).astype("uint8")
        under = canvas[TOP:BOTTOM, MARGIN:title_right]
        if np.percentile(contrast(light(under), light_of(ink)), 3) >= 4.5:
            break
    return Image.fromarray(canvas), ink


def whole(image, framed):
    """The picture uncut on the right: on its own border's color, or framed on the blog's page."""
    color = PAGE if framed else tuple(int(v) for v in border_color(image)[0])
    canvas = Image.new("RGB", (W, H), color)
    room = (560, 530)
    scale = min(room[0] / image.width, room[1] / image.height, 1.5)   # a small picture blown up is a blur
    image = image.resize((round(image.width * scale), round(image.height * scale)), Image.Resampling.LANCZOS)
    x, y = W - 48 - (room[0] + image.width) // 2, (H - image.height) // 2
    if framed:
        mask = Image.new("L", (image.width * 4, image.height * 4))
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, mask.width - 1, mask.height - 1), 24, fill=255)
        ImageDraw.Draw(canvas).rounded_rectangle((x - 1, y - 1, x + image.width, y + image.height), 7, fill=LINE)
        canvas.paste(image, (x, y), mask.resize(image.size, Image.Resampling.LANCZOS))
    else:
        canvas.paste(image, (x, y))
    return canvas, PAGE if light(np.array(canvas.getpixel((0, 0)))) <= 0.3 else INK


def with_bear():
    canvas = Image.new("RGB", (W, H), "#ecdcc8")   # the bear's own color, pale
    big = bear(660)
    canvas.paste(big, (W - 440, 120), big)
    return canvas, INK


def banner(title, chinese, path, options):
    if not path:
        title_set = set_title(title, chinese, 660, options.get("lines" if chinese else "lines_en"))
        canvas, ink = with_bear()
        draw_text(canvas, title_set, chinese, ink, mark=False)
        return canvas, "bear", title_set
    image = open_picture(path)
    kind = options.get("kind") or kind_of(image, path)
    title_set = set_title(title, chinese, 490, options.get("lines" if chinese else "lines_en"))
    if kind == "bleed":
        canvas, ink = bleed(image, options, MARGIN + 490)
    else:
        canvas, ink = whole(image, kind == "frame")
    draw_text(canvas, title_set, chinese, ink)
    return canvas, kind, title_set


def main(wanted):
    share = tomllib.loads((ROOT / "data/share.toml").read_text(encoding="utf-8"))
    covers = tomllib.loads((ROOT / "data/covers.toml").read_text(encoding="utf-8"))
    OUT.mkdir(parents=True, exist_ok=True)
    failed = []
    for path in sorted((ROOT / "content/posts").glob("*.md")):
        post, _, lang = path.stem.partition(".")
        if lang not in ("", "en") or wanted and post not in wanted:
            continue
        try:
            files = [front_matter(path)]
            for other in (path.with_name(f"{post}.md"), path.with_name(f"{post}.en.md")):
                if other != path and other.exists():
                    files.append(front_matter(other))
            source, options = pick_picture(post, files, share, covers)
            title = drawable(str(files[0][0]["title"]))
            image, kind, (size, lines, _) = banner(title, bool(re.search("[\u4e00-\u9fff]", title)), source, options)
            image.save(OUT / f"{path.stem}.jpg", quality=90, subsampling=0, optimize=True, progressive=True)
            print(f"{path.stem}: {kind} {source.name if source else ''}, {size}px {' / '.join(lines)}")
        except Exception as e:   # one post failing doesn't stop the others
            print(f"{path.stem}: {e!r}", file=sys.stderr)
            failed.append(path.stem)
    if failed:
        sys.exit(f"no new banner: {', '.join(failed)}")


if __name__ == "__main__":
    main(sys.argv[1:])
