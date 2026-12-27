#!/usr/bin/env python3
"""Word pairs between the two languages, for the language switch (themes/archie/static/js/lang-morph.js).

tools/morph/<post>.txt says which words of a Chinese paragraph are which words of its translation:

    #3a9f 會想要在大學期間交換…
    會想要 => I wanted to
    在大學期間 => during college

The number is the paragraph's (from `morph.py todo`); a line's right side is empty where the words have no
counterpart. Write these lines when translating.

    hugo -d /tmp/site && python3 tools/morph.py todo /tmp/site    what still has no pairs, ready to fill in
    python3 tools/morph.py build /tmp/site                       writes static/morph/<post>.json

The site finds a paragraph by its text, so one that was edited since only loses its pairs (the switch then
falls back to names, numbers and common words) until they are written again.
"""
import collections, glob, json, os, re, sys
from bs4 import BeautifulSoup, NavigableString

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'morph')
OUT = os.path.join(HERE, '..', 'static', 'morph')
TEXT = {'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'li', 'td', 'th', 'figcaption', 'time'}
MATH = re.compile(r'\$\$.+?\$\$|\\\[.+?\\\]|\\\(.+?\\\)|\$[^$]+?\$', re.S)
CJK = r'\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef\u3000-\u303f'


def classes(e):
    return e.get('class') or []


def is_text(e):
    return e.name in TEXT or bool({'tldr', 'description', 'meta'} & set(classes(e)))


def left_out(e):
    return any(a.name in ('pre', 'dialog', 'script', 'style') or {'toc', 'post-nav', 'visually-hidden', 'translations', 'lang-label', 'sidenote', 'stat',
                  'footnotes', 'references', 'cite-this'} & set(classes(a))
               for a in [e, *e.parents] if a.name)


def blocks(path):
    """The blocks of text of a page, as lang-morph.js sees them: (tag, text), formulas as □"""
    main = BeautifulSoup(open(path, encoding='utf-8').read(), 'lxml').select_one('main')
    out = []
    for e in main.find_all(is_text) if main else []:
        if left_out(e):
            continue
        t = ''.join(str(s) for s in e.find_all(string=True) if type(s) is NavigableString
                    and next(a for a in s.parents if is_text(a)) is e
                    and not any(a.name == 'sup' for a in s.parents) and not left_out(s.parent))
        out.append(('meta' if 'meta' in classes(e) else e.name, re.sub(r'\s+', ' ', MATH.sub('□', t)).strip(), post_of(e)))
    return out


def post_of(e):
    """In a list of posts: the one this block is about. The two languages can list them in another order."""
    while e is not None and e.name != 'main':
        to = {m[1] for a in e.select('a[href]') + ([e] if e.name == 'a' else []) for m in [re.search(r'/posts/([^/#?]+)/', a['href'])] if m}
        if to:
            return to.pop() if len(to) == 1 else None
        e = e.parent


def bare(t):
    return re.sub(r'[\s□]+', '', t)


def digest(t):
    """The same number as in lang-morph.js: FNV-1a over UTF-16 units, without spaces and formulas"""
    h = 0x811c9dc5
    b = bare(t).encode('utf-16-le')
    for i in range(0, len(b), 2):
        h = ((h ^ (b[i] | b[i + 1] << 8)) * 0x01000193) & 0xffffffff
    return format(h, 'x')


def side_by_side(a, b):
    """Versions with a paragraph more or less: the best match in order, by tag, length, and names and numbers"""
    def like(x, y):
        if x[0] != y[0]:
            return -9
        n, m = len(bare(x[1])) * 2.4 + 4, len(bare(y[1])) + 4
        p, q = (set(re.findall(r'[A-Za-z0-9]{2,}|□', t[1].lower())) for t in (x, y))
        return min(n, m) / max(n, m) + (1.5 * len(p & q) / len(p) if p else 0)
    best = {(0, 0): (0, None)}
    for i in range(len(a) + 1):
        for j in range(len(b) + 1):
            ways = []
            if i: ways.append((best[i - 1, j][0], (i - 1, j)))
            if j: ways.append((best[i, j - 1][0], (i, j - 1)))
            if i and j: ways.append((best[i - 1, j - 1][0] + like(a[i - 1], b[j - 1]), (i - 1, j - 1)))
            if ways: best[i, j] = max(ways)
    out, at = [], (len(a), len(b))
    while best[at][1]:
        to = best[at][1]
        if to == (at[0] - 1, at[1] - 1): out.append((a[to[0]], b[to[1]]))
        at = to
    return out[::-1]


def pairs_of_pages(site):
    """(post or 'site', Chinese text, English text) for every block that differs"""
    seen = set()
    pages = sorted(glob.glob(site + '/posts/*/index.html'))
    pages += [site + '/' + p + 'index.html' for p in ('', 'posts/', 'about/', 'tags/')]
    for zh in pages:
        rel = os.path.relpath(zh, site)
        en = os.path.join(site, 'en', rel)
        if not os.path.exists(en):
            continue
        name = rel.split('/')[1] if re.match(r'posts/[^/]+/index', rel) else 'site'
        a, b = blocks(zh), blocks(en)
        if name == 'site':
            there = collections.defaultdict(list)
            for tag, e, post in b:
                there[tag, post].append(e)
            both = [((tag, z), (tag, there[tag, post].pop(0))) for tag, z, post in a if there[tag, post]]
        elif len(a) == len(b):
            both = list(zip(a, b))
        else:
            both = side_by_side(a, b)
        for x, y in both:
            tag, z, e = x[0], x[1], y[1]
            if tag == 'time' or bare(z) == bare(e) or (name != 'site' and (z, e) in seen) or not re.search('[%s]' % CJK, z) or not re.search('[A-Za-z]', e):
                continue
            seen.add((z, e))
            yield name, z, e


def number(z, e):
    return digest(z + '|' + e)


def read_all():
    out = {}
    for path in sorted(glob.glob(os.path.join(SRC, '*.txt'))):
        for line in open(path, encoding='utf-8').read().split('\n'):
            m = re.match(r'#([0-9a-f]+)\b', line)
            if m:
                cur = out[m[1]] = []
            elif '=>' in line:
                z, e = line.split('=>', 1)
                cur.append((z.strip(), e.strip()))
    return out


def find(text, part, taken, near):
    """The free place of part in text that is closest to near (0 to 1)"""
    if not part:
        return None
    pat = r'\s*'.join(re.escape(c) for c in part.split())
    if re.match(r'[A-Za-z0-9]', part): pat = r'(?<![A-Za-z0-9])' + pat
    if re.search(r'[A-Za-z0-9]$', part): pat += r'(?![A-Za-z0-9])'
    best = None
    for m in re.finditer(pat, text, re.I):
        if any(taken[m.start():m.end()]):
            continue
        far = abs(m.start() / max(1, len(text)) - near)
        if best is None or far < best[0]:
            best = (far, m.start(), m.end())
    if best:
        for i in range(best[1], best[2]):
            taken[i] = True
        return best[1:]


def place(z, e, lines):
    """[from, length, from, length] in letters without spaces, for each line that can be found"""
    out, lost = [], []
    tz, te = [False] * len(z), [False] * len(e)
    spots = []
    at = 0
    for a, b in lines:
        s = z.find(a, at) if a else -1
        if s < 0:
            s = z.find(a) if a else -1
            if s >= 0 and any(tz[s:s + len(a)]):
                s = -1
        if s < 0:
            if a and b: lost.append((a, b))
            continue
        at = s + len(a)
        for i in range(s, at): tz[i] = True
        if b: spots.append((s, at, b))
    # the longest English parts first, so a short word can't take a piece of a longer one
    last = {}
    for s, t, b in sorted(spots, key=lambda x: -len(x[2])):
        p = find(e, b, te, s / max(1, len(z)))
        if p: last[s] = (s, t) + p
        else: lost.append((z[s:t], b))
    count = lambda t, i: len(bare(t[:i]).encode('utf-16-le')) // 2
    for s in sorted(last):
        a, b, c, d = last[s]
        out += [count(z, a), count(z, b) - count(z, a), count(e, c), count(e, d) - count(e, c)]
    cover = lambda t, k: sum(1 for c, x in zip(t, k) if x and re.match(r'\w', c)) / max(1, sum(1 for c in t if re.match(r'\w', c)))
    return out, lost, cover(z, tz), cover(e, te)


def main():
    if len(sys.argv) != 3 or sys.argv[1] not in ('todo', 'build'):
        sys.exit(__doc__)
    names = collections.OrderedDict()
    for name, z, e in pairs_of_pages(sys.argv[2]):
        names.setdefault(name, []).append((z, e))
    have = read_all()
    if sys.argv[1] == 'todo':
        for name, both in names.items():
            left = [(z, e) for z, e in both if number(z, e) not in have]
            if left:
                print('== %s.txt' % name)
            for z, e in left:
                print('#%s\nZH: %s\nEN: %s\n' % (number(z, e), z, e))
        return
    os.makedirs(OUT, exist_ok=True)
    for name, both in names.items():
        data, bad = [], []
        cz = ce = n = 0
        for z, e in both:
            lines = have.get(number(z, e))
            if not lines:
                continue
            spots, lost, a, b = place(z, e, lines)
            bad += [(number(z, e),) + x for x in lost]
            cz += a; ce += b; n += 1
            data.append([digest(z), digest(e), spots])
        with open(os.path.join(OUT, name + '.json'), 'w') as f:
            json.dump(data, f, separators=(',', ':'))
        print('%-50s %3d of %3d paragraphs, words covered: zh %3d%% en %3d%%, not found %d' %
              (name, n, len(both), 100 * cz / max(1, n), 100 * ce / max(1, n), len(bad)))
        for x in bad if os.environ.get('SHOW') else bad[:0]:
            print('   ', *x, sep='  ')


if __name__ == '__main__':
    main()
