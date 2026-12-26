#!/usr/bin/env python3
"""Subset the site's Chinese webfonts to the characters this site actually uses.

- Noto Serif TC draws the Chinese in everything one reads: Medium (500) for prose, SemiBold (600) for
  prose on phones, all the site's characters; Bold (700) for titles, headings and bold text, only the characters found there.
  ~8 MB per weight in full.
- Sarasa Mono TC (400 + 700) supplies the Chinese glyphs in code, after Roboto Mono. A small extra
  subset (sarasa-mono-tc-ui-400) holds the Chinese of the interface: dates, nav, tags, buttons.
  ~14 MB per weight in full.
- Noto Sans TC (400) is for the CMS interface and the end of the monospace stack. 5.7 MB in full.

We ship subsets and regenerate them whenever content changes (CI runs this before `hugo` — see
.github/workflows/hugo.yml — non-fatally, so when it fails the committed subsets are used).
A character missing from a stale subset falls back to the next font in the stack (Sarasa UI ->
Sarasa -> Noto Sans TC, Noto Serif TC Bold -> Medium, then the system's CJK font), so it never shows
tofu.

Usage:  pip install fonttools brotli py7zr && python3 tools/subset_fonts.py
"""
import hashlib
import pathlib
import re
import shutil
import subprocess
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONT_CACHE = ROOT / ".font-cache"
OUT = ROOT / "themes/archie/static/fonts"

VERSION = "1.0.42"
ARCHIVE = f"SarasaMonoTC-TTF-Unhinted-{VERSION}.7z"
URL = f"https://github.com/be5invis/Sarasa-Gothic/releases/download/v{VERSION}/{ARCHIVE}"
CACHE = FONT_CACHE / f"sarasa-{VERSION}"
WEIGHTS = {"Regular": 400, "Bold": 700}

# Noto Sans TC 2.004, the static Regular (CFF) from notofonts/noto-cjk at tag Sans2.004, the commit
# Google Fonts builds its Noto Sans TC from. Pinned by commit and checked by hash.
NOTO_COMMIT = "523d033d6cb47f4a80c58a35753646f5c3608a78"
NOTO_URL = f"https://raw.githubusercontent.com/notofonts/noto-cjk/{NOTO_COMMIT}/Sans/SubsetOTF/TC/NotoSansTC-Regular.otf"
NOTO_SHA256 = "5bab0cb3c1cf89dde07c4a95a4054b195afbcfe784d69d75c340780712237537"
NOTO = FONT_CACHE / "noto-sans-tc-2.004" / "NotoSansTC-Regular.otf"
# The OpenType features of the 1.4 MB file this replaced, plus halt/vhal: Chrome's default
# text-spacing-trim needs them to tighten adjacent punctuation (」，), as the system font already
# did for ，：（）. 2.004's other features (aalt, fwid, hwid, pwid, ruby, hist, dlig) are off by
# default and only pull in alternate glyphs.
NOTO_FEATURES = "ccmp,liga,locl,kern,palt,halt,vert,vrt2,vpal,vhal"

# Noto Serif TC, the static fonts of notofonts/noto-cjk at tag Serif2.003. Pinned by commit, checked by hash.
SERIF_COMMIT = "9b0f1436e455d902de067a2501422e5dc71ad16b"
SERIF_URL = f"https://raw.githubusercontent.com/notofonts/noto-cjk/{SERIF_COMMIT}/Serif/SubsetOTF/TC/"
SERIF_CACHE = FONT_CACHE / "noto-serif-tc-2.003"
SERIF_FILES = {
    500: ("NotoSerifTC-Medium.otf", "fd3936ff7cb87be3610d63a2d961ff06bd9ee2de9c0bb5a37890400487027e0f"),
    600: ("NotoSerifTC-SemiBold.otf", "e59aa64fa67b08efd000372cba5c4902424e50efef962084377c02c80f5ad593"),
    700: ("NotoSerifTC-Bold.otf", "3ca2b3294ec84b795d0a45695e78e3612a44dce50f9fc776cd40206340a5768d"),
}

# Everything the site can show: posts (drafts and .en.md too), UI strings, every template, the
# theme's scripts, data files and the CMS (its UI uses fonts.css). Only text files are read.
SOURCES = [
    ("content", "**/*.md"),
    ("i18n", "*.toml"),
    ("layouts", "**/*"),
    ("themes/archie/layouts", "**/*"),
    ("themes/archie/static/js", "**/*.js"),
    ("data", "**/*"),
    ("static/admin", "**/*"),
    (".", "config.toml"),
]
TEXT_SUFFIXES = {".md", ".html", ".xml", ".json", ".txt", ".toml", ".yaml", ".yml", ".js"}


def source_files(sources=SOURCES):
    for base, pattern in sources:
        for path in sorted((ROOT / base).glob(pattern)):
            if path.is_file() and path.suffix in TEXT_SUFFIXES:
                yield path, path.read_text(encoding="utf-8", errors="ignore")


def printable(chars):
    return "".join(sorted(c for c in set(chars) if c.isprintable() or c == " "))


def bold_characters():
    """Characters drawn bold: titles and headings, **bold**, <strong>, table heads, term lists, the
    captions and titles of alerts and link cards, and every interface string. Generous on purpose; one
    it misses is drawn from the Medium, thickened."""
    chars = set(chr(c) for c in range(0x20, 0x7F))
    for path, text in source_files():
        if path.suffix != ".md":
            chars.update(text)
            continue
        for found in re.findall(r"(?m)^\s*(?:>\s*)*#{1,6}\s.*$|^(?:title|tldr)\s*[:=].*$|^>\s*\[!.*$"
                                r"|^.*\n(?=\s*\|?\s*:?-{3,}:?\s*\|)|^.*\n(?=(?:=+|-+)\s*$)"
                                r"|\{\{[<%]\s*(?:linkcard|callout)\b.*?[>%]\}\}"
                                r"|(?s:\*\*.{1,400}?\*\*|__.{1,400}?__|<(?:strong|b|h[1-6]|th|dt)\b.{0,400}?</)", text):
            chars.update(found)
    return printable(chars | tag_characters())   # a tag's own page has it in the title


def tag_characters():
    chars = set()
    for _, text in source_files([("content", "**/*.md")]):
        front = re.match(r"(?s)\s*(---|\+\+\+)\n(.*?)\n\1", text)
        for found in re.findall(r"(?m)^tags\s*[:=].*(?:\n\s*-.*)*", front[2] if front else ""):
            chars.update(found)
    return chars


def ui_characters():
    """The Chinese in the site's frame: interface strings, templates, scripts, config and tags."""
    chars = set(chr(c) for c in range(0x20, 0x7F))
    for _, text in source_files([s for s in SOURCES if s[0] not in ("content", "data", "static/admin")]):
        chars.update(text)
    return printable(chars | tag_characters())


def site_characters():
    chars = set(chr(c) for c in range(0x20, 0x7F))           # printable ASCII
    chars.update(chr(c) for c in range(0x3000, 0x3040))      # CJK symbols & punctuation
    chars.update(chr(c) for c in range(0xFF01, 0xFF5F))      # full-width ASCII forms: ，：；？！（）…
    chars.update(chr(c) for c in range(0xFFE0, 0xFFE7))      # ￠￡￢￣￤￥￦ (not the half-width kana/hangul)
    for _, text in source_files():
        chars.update(text)
    return printable(chars)


def download(url, dest):
    """Fetch url to dest through a .part file, so an interrupted download never looks cached."""
    dest.parent.mkdir(parents=True, exist_ok=True)
    print(f"downloading {url}")
    part = dest.with_name(dest.name + ".part")
    with urllib.request.urlopen(url, timeout=300) as response, open(part, "wb") as f:
        shutil.copyfileobj(response, f)
    part.replace(dest)


def ensure_source_fonts():
    wanted = [CACHE / f"SarasaMonoTC-{w}.ttf" for w in WEIGHTS]
    if all(p.exists() for p in wanted):
        return
    CACHE.mkdir(parents=True, exist_ok=True)
    archive = CACHE / ARCHIVE
    if not archive.exists():
        download(URL, archive)
    try:  # pure Python, so it doesn't depend on what the CI image ships (pip install py7zr)
        import py7zr
        with py7zr.SevenZipFile(archive) as z:
            z.extractall(path=CACHE)
        if all(p.exists() for p in wanted):
            return
    except ImportError:
        pass
    for tool in (["7z", "x", "-y", f"-o{CACHE}", str(archive)], ["bsdtar", "-xf", str(archive), "-C", str(CACHE)],
                 ["tar", "-xf", str(archive), "-C", str(CACHE)]):
        if shutil.which(tool[0]) and subprocess.run(tool, capture_output=True).returncode == 0 and all(p.exists() for p in wanted):
            return
    raise RuntimeError("could not extract the Sarasa archive (need py7zr, 7z or bsdtar)")


def ensure_otf(path, url, sha256):
    def verified():
        return path.exists() and hashlib.sha256(path.read_bytes()).hexdigest() == sha256
    if verified():
        return
    download(url, path)
    if not verified():
        path.unlink()
        raise RuntimeError(f"{url} doesn't match the pinned sha256")


def subset(source, name, text, *options):
    out = OUT / name
    tmp = FONT_CACHE / f"{name}.tmp"   # moved into place once complete, so a failed run leaves the old file
    subprocess.run([sys.executable, "-m", "fontTools.subset", str(source), f"--text-file={text}", "--flavor=woff2",
                    "--name-IDs=*", "--name-languages=*",   # keep copyright/OFL fields (license requires them)
                    *options, f"--output-file={tmp}"], check=True)
    tmp.replace(out)
    print(f"  {out.relative_to(ROOT)}: {out.stat().st_size // 1024} KB")


def chars_file(name, chars):
    path = FONT_CACHE / name
    path.write_text(chars, encoding="utf-8")
    print(f"{name}: {len(chars)} characters ({sum('一' <= c <= '鿿' for c in chars)} CJK)")
    return path


def subset_sarasa(text):
    ensure_source_fonts()
    for name, weight in WEIGHTS.items():
        subset(CACHE / f"SarasaMonoTC-{name}.ttf", f"sarasa-mono-tc-{weight}.woff2", text, "--layout-features=*")


def subset_sarasa_ui(_):
    # from the subset above (new or committed), which has every character the interface uses
    subset(OUT / "sarasa-mono-tc-400.woff2", "sarasa-mono-tc-ui-400.woff2", chars_file("chars-ui.txt", ui_characters()),
           "--layout-features=*")


def subset_noto_sans(text):
    ensure_otf(NOTO, NOTO_URL, NOTO_SHA256)
    # --desubroutinize: CFF without subroutines compresses ~6% smaller in woff2
    subset(NOTO, "noto-sans-tc-400.woff2", text, f"--layout-features={NOTO_FEATURES}", "--desubroutinize")


def subset_noto_serif(text):
    texts = {500: text, 600: text, 700: chars_file("chars-bold.txt", bold_characters())}
    for weight, (name, sha256) in SERIF_FILES.items():
        ensure_otf(SERIF_CACHE / name, SERIF_URL + name, sha256)
        subset(SERIF_CACHE / name, f"noto-serif-tc-{weight}.woff2", texts[weight], f"--layout-features={NOTO_FEATURES}",
               "--desubroutinize")


def main():
    FONT_CACHE.mkdir(exist_ok=True)
    text = chars_file("chars.txt", site_characters())
    failed = []
    for name, job in (("Noto Serif TC", subset_noto_serif), ("Sarasa Mono TC", subset_sarasa),
                      ("Sarasa Mono TC UI", subset_sarasa_ui), ("Noto Sans TC", subset_noto_sans)):
        try:  # one font failing (e.g. its download) doesn't stop the others
            job(text)
        except Exception as e:
            print(f"{name}: {e}", file=sys.stderr)
            failed.append(name)
    if failed:
        sys.exit(f"not updated: {', '.join(failed)}; the committed subsets stay in place")


if __name__ == "__main__":
    main()
