// From one language to the other, by meaning: when the language switch is pressed, every word on screen
// travels to the place of its translation and turns into it on the way. Which word is which was written
// down when the post was translated: tools/morph/<post>.txt, made into static/morph/<post>.json by
// tools/morph.py. Both pages find a paragraph by its text, so one edited since then just fades.
// The old page notes where its words are (hold), the new page starts from there (play). They are drawn as
// pictures on one canvas, so hundreds can move at once without the browser laying out or painting text.
// After Chevalier et al., "Using Text Animated Transitions to Support Navigation in Document Histories"
// (CHI 2010), which does this between two revisions of a text. The timing follows what is known to help
// the eye keep hold of a moving thing: slow at both ends (Dragicevic et al., CHI 2011).
(function () {
    var KEY = 'lang-morph';
    var LINK = 'a.lang-switch, .translations a[data-same-post]';
    var TEXT = 'h1,h2,h3,h4,h5,h6,p,li,td,th,figcaption,time,.tldr,.description,.meta,.stat';
    var NOT = '.translations, .toc, .post-nav, pre, dialog, .visually-hidden, .sidenote, .footnotes, .references, .cite-this';
    var MATH = /\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$[^$]+?\$/g;
    var OUT = 90, MOVE = 640, WAVE = 170;

    var main = document.querySelector('main');
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var speed = 1;
    var parsed = document.readyState !== 'loading';
    document.addEventListener('DOMContentLoaded', function () { parsed = true; });

    // ---- The text of the page ----

    // The same number as in tools/morph.py: FNV-1a
    function digest(s) {
        var h = 0x811c9dc5;
        for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
        return (h >>> 0).toString(16);
    }

    // A block of text letter by letter, without spaces and formulas: its text, and where each letter is
    function letters(el) {
        var raw = '', at = [];
        var walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (var n = walk.nextNode(); n; n = walk.nextNode()) {
            var p = n.parentElement;
            if (p.closest(TEXT) !== el || p.closest('.katex, sup, script, style, .lang-label')) continue;
            for (var i = 0; i < n.data.length; i++) at.push([n, i]);
            raw += n.data;
        }
        raw = raw.replace(MATH, function (m) { return m.replace(/[\s\S]/g, ' '); });
        var text = '', place = [], gap = [];
        for (var j = 0; j < raw.length; j++) {
            if (/\s/.test(raw[j])) continue;
            gap.push(j > 0 && /\s/.test(raw[j - 1]));
            text += raw[j];
            place.push(at[j]);
        }
        return { el: el, text: text, place: place, gap: gap };
    }

    // The blocks of the page, each with a name that its translation can be found by. A date is the same
    // date in both, a number about the post (data-same) the same number; the same words twice on a page are told apart by their order.
    function blocks() {
        var count = {};
        return Array.prototype.filter.call(main.querySelectorAll(TEXT), function (e) { return !e.closest(NOT); })
            .map(function (e) {
                var b = letters(e);
                b.id = e.tagName === 'TIME' ? '@' + e.getAttribute('datetime') : e.dataset.same ? '@' + e.dataset.same : digest(b.text);
                b.nth = count[b.id] = (count[b.id] || 0) + 1;
                return b;
            });
    }

    // ---- Where the words are ----

    var pen = document.createElement('canvas').getContext('2d');
    var styles = new Map();
    function style(node) {
        var e = node.parentElement;
        if (!styles.has(e)) {
            var css = getComputedStyle(e);
            var font = css.fontStyle + ' ' + css.fontWeight + ' ' + css.fontSize + ' ' + css.fontFamily;
            pen.font = font;
            styles.set(e, { f: font, s: parseFloat(css.fontSize), c: css.color, up: pen.measureText('x').fontBoundingBoxAscent });
        }
        return styles.get(e);
    }

    // The letters from..from+n of a block as pieces that each stand on one line
    function pieces(b, from, n) {
        var out = [];
        var end = Math.min(b.place.length, from + n);
        function box(i, j) {
            var r = document.createRange();
            r.setStart(b.place[i][0], b.place[i][1]);
            r.setEnd(b.place[j - 1][0], b.place[j - 1][1] + 1);
            var l = Infinity, t = Infinity, w = -Infinity, low = -Infinity;
            Array.prototype.forEach.call(r.getClientRects(), function (q) {
                if (!q.width) return;
                l = Math.min(l, q.left); t = Math.min(t, q.top); w = Math.max(w, q.right); low = Math.max(low, q.bottom);
            });
            return { range: r, l: l, t: t, w: w - l, h: low - t };
        }
        function add(i, j) {
            var r = box(i, j);
            if (!(r.w > 0)) return;
            var s = style(b.place[i][0]);
            // More than one line: cut where the letters step down
            if (r.h > s.s * 2.1 && j - i > 1) {
                var top = box(i, i + 1).t, k = i + 1;
                while (k < j && Math.abs(box(k, k + 1).t - top) < s.s * 0.8) k++;
                if (k < j) { add(i, k); add(k, j); return; }
            }
            var text = '';
            for (var m = i; m < j; m++) text += (m > i && b.gap[m] ? ' ' : '') + b.text[m];
            out.push({ range: r.range, t: text, x: r.l, y: r.t + s.up, w: r.w, f: s.f, s: s.s, c: s.c });
        }
        if (from < end) add(from, end);
        return out;
    }

    // ---- What belongs to what ----

    var known = null;
    function load() {
        if (known) return known;
        var post = /\/posts\/([^/]+)\//.exec(location.pathname);
        known = fetch('/morph/' + (post ? post[1] : 'site') + '.json').then(function (r) { return r.ok ? r.json() : []; })
            .then(function (list) { known.list = list; }).catch(function () { known.list = []; });
        return known;
    }

    // Every word on screen, with the place of its translation: [block, which one, first letter, letters]
    function words() {
        var side = /^en/.test(document.documentElement.lang) ? 1 : 0;
        var by = {};
        ((known && known.list) || []).forEach(function (e) { (by[e[side]] = by[e[side]] || []).push(e); });
        var out = [];
        blocks().forEach(function (b) {
            var r = b.el.getBoundingClientRect();
            if (r.bottom < 0 || r.top > innerHeight || !r.width || !b.text) return;
            var e = by[b.id] && by[b.id][Math.min(b.nth, by[b.id].length) - 1];
            var parts = [];
            var at = 0;
            function rest(to) { if (to > at) parts.push([at, to - at]); }
            if (e) {
                var s = e[2], list = [];
                for (var i = 0; i < s.length; i += 4) list.push(side ? [s[i + 2], s[i + 3], s[i], s[i + 1]] : [s[i], s[i + 1], s[i + 2], s[i + 3]]);
                list.sort(function (x, y) { return x[0] - y[0]; }).forEach(function (p) {
                    rest(p[0]);
                    parts.push([p[0], p[1], [e[1 - side], b.nth, p[2], p[3]]]);
                    at = p[0] + p[1];
                });
                rest(b.text.length);
            } else if (b.id[0] === '@') {
                parts.push([0, b.text.length, [b.id, b.nth, 0, 99]]);
            } else {
                // Perhaps the same in both languages: then it stays
                for (var j = 1; j <= b.text.length; j++) {
                    if (j < b.text.length && !b.gap[j]) continue;
                    parts.push([at, j - at, [b.id, b.nth, at, j - at]]);
                    at = j;
                }
            }
            parts.forEach(function (p) {
                pieces(b, p[0], p[1]).forEach(function (w, i, all) {
                    if (w.y < -40 || w.y > innerHeight + 60) return;
                    delete w.range;
                    if (p[2]) w.to = p[2].concat(i, all.length);
                    out.push(w);
                });
            });
        });
        return out;
    }

    // The pictures on screen: the same in both versions, so they stay, and only move if their place does
    function pictures(all) {
        return Array.prototype.filter.call(main.querySelectorAll('img'), function (e) {
            var r = e.getBoundingClientRect();
            return r.width > 40 && r.height > 40 && r.bottom > 0 && r.top < innerHeight && (all || (e.complete && e.currentSrc));
        }).slice(0, 8).map(function (e) {
            var r = e.getBoundingClientRect();
            var css = getComputedStyle(e);
            var src = e.currentSrc || e.src;
            return {
                img: src, name: src.split('/').pop().replace(/_hu_.*/, ''), x: r.left, y: r.top, w: r.width, h: r.height,
                css: 'object-fit:' + css.objectFit + ';background:' + css.backgroundColor + ';border-radius:' + css.borderRadius +
                    ';outline:' + css.outline + ';outline-offset:' + css.outlineOffset
            };
        });
    }

    function run(e, frames, ms, delay, easing) {
        return e.animate(frames, { duration: ms * speed, delay: (delay || 0) * speed, easing: easing || 'ease', fill: 'both' });
    }

    // ---- The old page ----

    var held = null;
    function release() {
        if (!held) return;
        held.forEach(function (a) { a.cancel(); });
        held = null;
    }
    // Answers with the words, and when to move on. The text stands still until the new page takes over; what
    // is not text goes.
    function hold() {
        release();
        styles.clear();
        var note = { words: words(), pictures: pictures() };
        var a = document.querySelector('.content > header a.lang-switch');
        if (a) note.name = { t: a.textContent.trim(), w: a.getBoundingClientRect().width, f: getComputedStyle(a).fontFamily };
        held = Array.prototype.filter.call(main.querySelectorAll('pre, hr, .katex, .toc, .post-nav, .sidenote, .footnotes, .references, .cite-this, iframe'), function (e) {
            var r = e.getBoundingClientRect();
            return r.bottom > 0 && r.top < innerHeight;
        }).map(function (e) { return run(e, [{ opacity: 1 }, { opacity: 0 }], OUT); });
        return { words: note, wait: (held.length ? OUT : 0) * speed };
    }

    // Lists keep their place too (posts: js/lang-switch.js, by section): the first row on screen
    function mark() {
        if (scrollY < 40 || document.querySelector('section.body')) return null;
        var all = blocks(), i = all.findIndex(function (b) { return b.el.getBoundingClientRect().top > 60; });
        return i < 0 ? null : { i: i, of: all.length, top: all[i].el.getBoundingClientRect().top };
    }
    function goTo(m) {
        var all = m && blocks();
        if (!m || all.length !== m.of) return;
        var bar = document.querySelector('.content > header');
        if (bar) {
            bar.setAttribute('data-nav-keep', '');
        }
        scrollTo({ top: scrollY + all[m.i].el.getBoundingClientRect().top - m.top, behavior: 'instant' });
    }

    // ---- The new page ----

    // Slow at both ends: cubic-bezier(0.45, 0, 0.15, 1)
    function ease(x) {
        if (x <= 0) return 0;
        if (x >= 1) return 1;
        var t = x;
        for (var i = 0; i < 6; i++) {
            var f = 3 * (1 - t) * (1 - t) * t * 0.45 + 3 * (1 - t) * t * t * 0.15 + t * t * t - x;
            var d = 3 * (1 - t) * (1 - t) * 0.45 + 6 * (1 - t) * t * (0.15 - 0.45) + 3 * t * t * (1 - 0.15);
            if (Math.abs(d) < 1e-4) break;
            t = Math.max(0, Math.min(1, t - f / d));
        }
        return 3 * (1 - t) * t * t + t * t * t;
    }
    function between(x, a, b) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }

    // The words as pictures, on one sheet
    function sheet(list, dpr) {
        var W = 2048, x = 0, y = 0, row = 0;
        list.forEach(function (w) {
            w.pad = Math.ceil(w.s * 0.35);
            w.W = Math.ceil((w.w + 2 * w.pad) * dpr);
            w.H = Math.ceil(w.s * 2 * dpr);
            if (x + w.W > W) { x = 0; y += row; row = 0; }
            w.X = x; w.Y = y;
            x += w.W; row = Math.max(row, w.H);
        });
        var c = document.createElement('canvas');
        c.width = W;
        c.height = Math.min(8192, Math.max(1, y + row));
        var g = c.getContext('2d');
        g.textBaseline = 'alphabetic';
        list.forEach(function (w) {
            g.setTransform(dpr, 0, 0, dpr, w.X, w.Y);
            g.font = w.f;
            g.fillStyle = w.c;
            // The line may be justified: spread the words, or the letters, as wide as they stand on the page
            var parts = w.t.indexOf(' ') > 0 ? w.t.match(/\S+ ?/g) : Array.from(w.t);
            var extra = parts.length > 1 ? (w.w - g.measureText(w.t).width) / (parts.length - 1) : 0;
            var at = w.pad, base = w.s * 1.4;
            if (Math.abs(extra) < 0.08) g.fillText(w.t, at, base);
            else parts.forEach(function (p) { g.fillText(p, at, base); at += g.measureText(p).width + extra; });
        });
        return c;
    }

    // While a word travels, its own place in the text stays empty, so it never shows twice
    function cover(ranges) {
        if (!window.Highlight || !CSS.highlights) return false;
        if (!ranges) CSS.highlights.delete('morph');
        else {
            var h = new Highlight();
            ranges.forEach(function (r) { h.add(r); });
            CSS.highlights.set('morph', h);
        }
        return true;
    }

    function play(note) {
        var root = document.documentElement;
        styles.clear();
        var dpr = window.devicePixelRatio || 1;
        var layer = document.createElement('div');
        layer.className = 'morph';
        layer.setAttribute('aria-hidden', 'true');
        document.body.appendChild(layer);

        var old = note.words || [];
        var canvas = document.createElement('canvas');
        // As wide as the text, not the window: the less there is to paint, the smoother it runs
        var column = main.getBoundingClientRect();
        var left = Math.max(0, Math.floor(column.left - 24));
        var wideness = Math.min(innerWidth - left, Math.ceil(column.width + 48));
        canvas.width = Math.round(wideness * dpr);
        canvas.height = Math.round(innerHeight * dpr);
        canvas.style.left = left + 'px';
        canvas.style.width = wideness + 'px';
        canvas.style.height = innerHeight + 'px';
        var g = canvas.getContext('2d');
        var before = sheet(old, dpr), after = null, moves = null, ranges = [];

        function draw(from, w, x, y, wide, k, alpha) {
            if (alpha <= 0.004) return;
            g.globalAlpha = alpha;
            // Stretched towards the other word's width, but never so far that the letters look odd
            var sx = Math.max(0.65, Math.min(1.5, wide / w.w));
            x += (wide - w.w * sx) / 2;
            var X = (x - left - w.pad * sx) * dpr, Y = (y - w.s * 1.4 * k) * dpr;
            // At rest exactly on the pixels, so it is as sharp as the text
            if (Math.abs(sx - 1) < 0.002 && Math.abs(k - 1) < 0.002) g.drawImage(from, w.X, w.Y, w.W, w.H, Math.round(X), Math.round(Y), w.W, w.H);
            else g.drawImage(from, w.X, w.Y, w.W, w.H, X, Y, w.W * sx, w.H * k);
        }
        function frame(ms) {
            g.clearRect(0, 0, canvas.width, canvas.height);
            if (!moves) { old.forEach(function (w) { draw(before, w, w.x, w.y, w.w, 1, 1); }); return; }
            moves.forEach(function (m) {
                var a = m.a, b = m.b;
                if (!b) { draw(before, a, a.x, a.y, a.w, 1, 1 - between(ms, 0, 170)); return; }
                var u = (ms - m.wait) / MOVE, p = ease(u);
                var x = a.x + (b.x - a.x) * p, y = a.y + (b.y - a.y) * p, w = a.w + (b.w - a.w) * p, s = a.s + (b.s - a.s) * p;
                if (a.t === b.t && !m.more && !m.less) { draw(after, b, x, y, w, s / b.s, 1); return; }
                // One becomes the other where it moves fastest
                if (!m.more) draw(before, a, x, y, w, s / a.s, 1 - between(u, 0.12, 0.4));
                if (!m.less) draw(after, b, x, y, w, s / b.s, between(u, 0.18, 0.46));
            });
        }

        // Where every word goes
        function plan() {
            var by = {};
            blocks().forEach(function (b) { by[b.id + '/' + b.nth] = b; });
            var made = {}, list = [];
            moves = [];
            old.forEach(function (w) {
                var to = w.to, b = to && (by[to[0] + '/' + to[1]] || by[to[0] + '/1']);
                if (!b) { moves.push({ a: w }); return; }
                var id = to.slice(0, 4).join('/');
                if (!made[id]) {
                    made[id] = pieces(b, to[2], to[3]);
                    made[id].forEach(function (q) { ranges.push(q.range); list.push(q); });
                }
                // Either may be broken over two lines, the other not
                var all = made[id], i = to[4];
                var wait = WAVE * Math.max(0, Math.min(1, w.y / innerHeight));
                if (!all.length) { moves.push({ a: w }); return; }
                if (i >= all.length) { moves.push({ a: w, b: all[all.length - 1], wait: wait, less: true }); return; }
                moves.push({ a: w, b: all[i], wait: wait });
                if (i === to[5] - 1) all.slice(i + 1).forEach(function (q) { moves.push({ a: w, b: q, wait: wait, more: true }); });
            });
            after = sheet(list, dpr);
        }

        // Pictures
        var shown = pictures(true);
        (note.pictures || []).forEach(function (a) {
            var b = shown.filter(function (v) { return v.name === a.name && !v.used; })[0];
            if (b) b.used = true;
            var i = new Image();
            var on = b || a;
            i.decoding = 'sync';
            i.alt = '';
            i.style.cssText = a.css + ';left:' + on.x + 'px;top:' + on.y + 'px;width:' + on.w + 'px;height:' + on.h + 'px';
            i.src = a.img;
            layer.appendChild(i);
            if (!b) run(i, [{ opacity: 1 }, { opacity: 0 }], 160);
            else if (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.w - b.w) > 1) {
                run(i, [{ transform: 'translate(' + (a.x - b.x) + 'px,' + (a.y - b.y) + 'px) scale(' + a.w / b.w + ')' }, { transform: 'none' }],
                    MOVE, WAVE * Math.max(0, Math.min(1, a.y / innerHeight)), 'cubic-bezier(0.45, 0, 0.15, 1)');
            }
        });
        layer.appendChild(canvas);

        // The switch turns into the other name like any other word, from where it stood
        var name = document.querySelector('.content > header a.lang-switch');
        if (name && note.name) {
            var ghost = document.createElement('span');
            ghost.className = 'lang-ghost';
            ghost.setAttribute('aria-hidden', 'true');
            ghost.textContent = note.name.t;
            ghost.style.fontFamily = note.name.f;
            var word = document.createElement('span');
            word.className = 'lang-word';
            while (name.firstChild) word.appendChild(name.firstChild);
            name.appendChild(word);
            name.appendChild(ghost);
            var ratio = name.getBoundingClientRect().width / note.name.w || 1;
            run(ghost, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scaleX(' + ratio + ')' }], 300, 40, 'ease-in-out');
            run(word, [{ opacity: 0, transform: 'scaleX(' + 1 / ratio + ')' }, { opacity: 0, offset: 0.25 }, { opacity: 1, transform: 'none' }], 380, 40, 'ease-in-out')
                .finished.then(function () {
                    ghost.remove();
                    while (word.firstChild) name.insertBefore(word.firstChild, word);
                    word.remove();
                }, function () {});
        }

        var fade = main.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1e7, fill: 'both' });
        root.removeAttribute('data-morph');
        frame(0);

        var end = MOVE + WAVE, start = 0, covered = false, over = false;
        function finish() {
            if (over) return;
            over = true;
            fade.cancel();
            cover(null);
            layer.remove();
            window.removeEventListener('wheel', finish);
            window.removeEventListener('touchmove', finish);
        }
        // A reader who moves on is not kept waiting
        window.addEventListener('wheel', finish, { passive: true });
        window.addEventListener('touchmove', finish, { passive: true });

        function begin(now) {
            if (over) return;
            if (!moves) plan();
            covered = cover(ranges);
            fade.cancel();
            // The rest of the text once the words are all but home
            fade = run(main, [{ opacity: 0 }, { opacity: 1 }], covered ? 260 : 140, covered ? end * 0.62 : end);
            frame(0);
            requestAnimationFrame(function (first) {
                start = first;
                fade.currentTime = 0;
                requestAnimationFrame(step);
            });
        }
        function step(now) {
            if (over) return;
            var ms = (now - start) / speed;
            frame(ms);
            if (ms < end + (covered ? 0 : 140)) requestAnimationFrame(step);
            else finish();
        }
        // Lines are evened out and formulas set by scripts that run once the page is parsed, and both move
        // the text: go when that is done
        var math = window.renderMathInElement || document.querySelector('script[src*="katex"]');
        var asked = 0;
        function ready() { return parsed && (!math || main.querySelector('.katex')); }
        if (ready()) begin(performance.now());
        else requestAnimationFrame(function wait(now) {
            asked = asked || now;
            if (now - asked < 450 && !ready()) requestAnimationFrame(wait);
            else begin(now);
        });
        setTimeout(finish, 1200 + end * speed);
        return old.length;
    }

    window.langMorph = {
        hold: hold, play: play, release: release, load: load,
        slow: function (n) { speed = n; },
        calm: calm || !main || !main.animate
    };
    if (window.langMorph.calm) return;

    // Back to a page kept in the browser's memory
    window.addEventListener('pageshow', release);

    // Read the word pairs, and the other version into the cache, when the pointer reaches the switch
    var asked = '';
    function look(e) {
        var a = e.target.closest && e.target.closest(LINK);
        if (!a || asked === a.href) return;
        asked = a.href;
        load();
        fetch(a.href).catch(function () { asked = ''; });
    }
    ['pointerover', 'touchstart', 'focusin'].forEach(function (type) {
        document.addEventListener(type, look, { passive: true });
    });

    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest(LINK);
        if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        if (held) return;
        held = [];
        Promise.race([load(), new Promise(function (r) { setTimeout(r, 350); })]).then(function () {
            var h = hold();
            try {
                sessionStorage.setItem(KEY, JSON.stringify({ time: Date.now(), path: a.pathname, words: h.words, mark: mark() }));
            } catch (err) { release(); }
            setTimeout(function () { location.href = a.href; }, h.wait);
        });
    });

    // Arriving: partials/header.html has hidden the text (data-morph) and holds the first frame
    if (!document.documentElement.hasAttribute('data-morph')) return;
    var note = null;
    try {
        note = JSON.parse(sessionStorage.getItem(KEY));
        sessionStorage.removeItem(KEY);
    } catch (err) {}
    if (note) {
        goTo(note.mark);
        play(note.words);
    } else document.documentElement.removeAttribute('data-morph');
})();
