// Search: one panel (partials/search-panel.html), used over the whole screen from the bar and in the
// page at /search/. Every post's title, tags, description and full text, as one types.
(function () {
    // ── Text ──
    var MARKS = /\p{M}+/gu;
    var NOT_WORDS = /[^\p{L}\p{N}\s]+/gu;

    // Lower case, no accents ("zurich" finds "Zürich"), punctuation as spaces
    function fold(s) {
        return (s || '').normalize('NFKD').toLowerCase().replace(MARKS, '').replace(NOT_WORDS, ' ');
    }
    function normalize(s) {
        return fold(s).replace(/\s+/g, ' ').trim();
    }
    function tokenize(s) {
        var n = normalize(s);
        return n ? n.split(' ') : [];
    }

    // The folded text with, for each of its characters, the place it came from
    function foldWithMap(source) {
        var text = '';
        var map = [];
        var at = 0;
        Array.from(source).forEach(function (ch) {
            var f = fold(ch);
            for (var i = 0; i < f.length; i++) map.push(at);
            text += f;
            at += ch.length;
        });
        map.push(at);
        return { text: text, map: map };
    }

    // Where a word of the query stands. A Latin one only at the start of a word ("eth" is in "ETH", not in
    // "whether"), a single letter only by itself ("C++"); when no post has it so, anywhere (loose).
    var loose = false;
    function find(text, token, from) {
        var i = text.indexOf(token, from || 0);
        if (loose || !/^[a-z0-9]/.test(token)) return i;
        while (i !== -1 && (/[a-z0-9]/.test(text[i - 1] || ' ') ||
            (token.length === 1 && /[a-z0-9]/.test(text[i + 1] || ' ')))) i = text.indexOf(token, i + 1);
        return i;
    }
    function has(text, token) { return find(text, token) !== -1; }

    // Where the words of the query stand in the text: merged [from, to] pairs, in order
    function findRanges(source, tokens) {
        var f = foldWithMap(source);
        var found = [];
        tokens.forEach(function (t) {
            for (var i = find(f.text, t); i !== -1; i = find(f.text, t, i + t.length)) {
                found.push([f.map[i], f.map[i + t.length]]);
            }
        });
        found.sort(function (a, b) { return a[0] - b[0]; });
        return found.reduce(function (out, r) {
            var last = out[out.length - 1];
            if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
            else out.push(r);
            return out;
        }, []);
    }

    // The text with the words of the query marked
    function marked(el, source, tokens) {
        var at = 0;
        findRanges(source, tokens).forEach(function (r) {
            el.append(source.slice(at, r[0]));
            var m = document.createElement('mark');
            m.textContent = source.slice(r[0], r[1]);
            el.append(m);
            at = r[1];
        });
        el.append(source.slice(at));
        return el;
    }

    // ── Index ──
    var indexes = {};
    function loadIndex(url) {
        if (!indexes[url]) {
            indexes[url] = fetch(url).then(function (r) {
                if (!r.ok) throw new Error('search index: ' + r.status);
                return r.json();
            }).then(function (list) {
                return list.map(function (e) {
                    var tags = (e.tags || []).join(' · ');
                    return {
                        title: e.title || '',
                        url: e.permalink,
                        date: e.date || '',
                        displayDate: e.displayDate || '',
                        description: e.description || '',
                        tags: tags,
                        content: e.content || e.summary || '',
                        fTitle: normalize(e.title),
                        fTags: normalize(tags),
                        fDescription: normalize(e.description),
                        fContent: normalize(e.content || e.summary)
                    };
                }).sort(function (a, b) { return b.date.localeCompare(a.date); });
            });
            // Offline for a moment: try again next time
            indexes[url].catch(function () { delete indexes[url]; });
        }
        return indexes[url];
    }

    // Posts that have every word somewhere; a title counts more than a tag, a tag more than the text
    function rank(entries, tokens) {
        return entries.map(function (e) {
            var score = 0;
            var all = tokens.every(function (t) {
                var s = (has(e.fTitle, t) ? 8 : 0) + (has(e.fTags, t) ? 5 : 0) +
                    (has(e.fDescription, t) ? 3 : 0) + (has(e.fContent, t) ? 1 : 0);
                score += s;
                return s > 0;
            });
            return all && { entry: e, score: score };
        }).filter(Boolean).sort(function (a, b) {
            return b.score - a.score || b.entry.date.localeCompare(a.entry.date);
        }).map(function (r) { return r.entry; });
    }

    // The line under a title: the text around the first word found, else the description
    function excerpt(e, tokens) {
        var any = function (folded) { return tokens.some(function (t) { return has(folded, t); }); };
        if (any(e.fDescription)) return e.description;
        if (!any(e.fContent)) return any(e.fTags) ? e.tags : e.description;
        var first = findRanges(e.content, tokens)[0];
        if (!first) return e.description;
        var cjk = /[\u3400-\u9fff]/.test(e.content.slice(first[0], first[0] + 80));
        var from = Math.max(0, first[0] - (cjk ? 14 : 36));
        // Not in the middle of an English word
        if (from) while (from < first[0] && /[\w'’-]/.test(e.content[from - 1]) && /[\w'’-]/.test(e.content[from])) from++;
        var to = first[0] + (cjk ? 110 : 220);
        return (from ? '⋯' : '') + e.content.slice(from, to).trim() + (to < e.content.length ? '⋯' : '');
    }

    // ── Panel ──
    function setUp(root) {
        var input = root.querySelector('[data-search-input]');
        var status = root.querySelector('[data-search-status]');
        var list = root.querySelector('[data-search-results]');
        var scroller = root.querySelector('.search-scroll');
        var url = root.dataset.searchIndexUrl;
        var inPage = !root.closest('dialog');
        var timer;

        function say(key, fallback, values) {
            status.textContent = (root.dataset[key] || fallback).replace(/\{(\w)\}/g, function (m, k) {
                return values && k in values ? values[k] : m;
            });
        }

        function draw(entries, tokens) {
            list.replaceChildren.apply(list, entries.map(function (e) {
                var li = document.createElement('li');
                var a = document.createElement('a');
                var title = document.createElement('span');
                var date = document.createElement('span');
                var text = document.createElement('span');
                a.href = e.url;
                title.className = 'search-result-title';
                date.className = 'search-result-date';
                text.className = 'search-result-text';
                marked(title, e.title, tokens);
                date.textContent = e.displayDate;
                a.append(title, ' ', date);
                var x = tokens.length ? excerpt(e, tokens) : '';
                if (x) a.append(' ', marked(text, x, tokens));
                li.append(a);
                return li;
            }));
            scroller.scrollTop = 0;
        }

        function run() {
            clearTimeout(timer);
            var query = input.value.trim();
            var tokens = tokenize(query);
            if (inPage) {
                var u = new URL(location.href);
                if (query) u.searchParams.set('q', query); else u.searchParams.delete('q');
                history.replaceState(history.state, '', u);
            }
            var slow = setTimeout(function () { say('textLoading', 'Loading…'); }, 300);
            return loadIndex(url).then(function (entries) {
                clearTimeout(slow);
                if (input.value.trim() !== query) return;
                // Nothing typed yet: the latest posts, so the screen is never blank
                if (!tokens.length) {
                    root.classList.remove('has-query');
                    say('textStart', 'Latest posts');
                    draw(entries.slice(0, 6), []);
                    return;
                }
                loose = false;
                var hits = rank(entries, tokens);
                if (!hits.length) {
                    loose = true;
                    hits = rank(entries, tokens);
                }
                root.classList.add('has-query');
                if (!hits.length) say('textNoResults', 'No matching posts.');
                else say(hits.length === 1 ? 'textResult' : 'textResults', '{n} results', { n: hits.length, q: query });
                draw(hits, tokens);
            }, function () {
                clearTimeout(slow);
                list.replaceChildren();
                say('textError', 'The search index could not be loaded.');
            });
        }

        // Wait for an IME to commit: half-typed Zhuyin or Pinyin never matches
        function soon() {
            clearTimeout(timer);
            timer = setTimeout(run, 120);
        }
        input.addEventListener('input', function (e) { if (!e.isComposing) soon(); });
        input.addEventListener('compositionend', soon);

        function links() { return Array.from(list.querySelectorAll('a')); }

        input.addEventListener('keydown', function (e) {
            // Keys that belong to the IME: Chrome says isComposing, Safari only keyCode 229
            if (e.isComposing || e.keyCode === 229) return;
            if (e.key === 'ArrowDown' && links()[0]) {
                e.preventDefault();
                links()[0].focus();
            } else if (e.key === 'Enter') {
                e.preventDefault();
                // On a phone the key only puts the keyboard away; with a real one it opens the first
                // result, which is drawn as the chosen one
                if (matchMedia('(hover: none)').matches) { run(); input.blur(); return; }
                if (tokenize(input.value).length) run().then(function () { if (links()[0]) links()[0].click(); });
            }
        });
        list.addEventListener('keydown', function (e) {
            if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
            var all = links();
            var i = all.indexOf(document.activeElement);
            if (i === -1) return;
            e.preventDefault();
            var to = all[i + (e.key === 'ArrowDown' ? 1 : -1)];
            if (to) to.focus();
            else if (e.key === 'ArrowUp') { input.focus(); input.select(); }
        });

        return { input: input, run: run, load: function () { return loadIndex(url); } };
    }

    // ── The button in the bar, and "/" ──
    var toggle = document.getElementById('search-toggle');
    var dialog = document.getElementById('search-dialog');
    var pageRoot = document.querySelector('main [data-search-root]');
    var panel;

    if (pageRoot) {
        panel = setUp(pageRoot);
        panel.input.value = new URLSearchParams(location.search).get('q') || '';
        panel.run();
    }

    function open() {
        if (pageRoot || !dialog || !dialog.showModal) {
            if (panel) { panel.input.focus(); panel.input.select(); }
            return;
        }
        if (!panel) {
            panel = setUp(dialog.querySelector('[data-search-root]'));
            dialog.querySelector('[data-search-close]').addEventListener('click', function () { dialog.close(); });
            // Esc closes at once (by itself it would first empty the field, and what was typed is worth
            // keeping), but not the Esc that drops half-typed Zhuyin
            panel.input.addEventListener('keydown', function (e) {
                if (e.key !== 'Escape' || e.isComposing || e.keyCode === 229) return;
                e.preventDefault();
                dialog.close();
            });
            var composing = false;
            panel.input.addEventListener('compositionstart', function () { composing = true; });
            panel.input.addEventListener('compositionend', function () { setTimeout(function () { composing = false; }, 50); });
            dialog.addEventListener('cancel', function (e) { if (composing) e.preventDefault(); });
            dialog.addEventListener('close', function () { document.documentElement.classList.remove('search-open'); });
        }
        document.documentElement.classList.add('search-open');
        // What is drawn while it opens comes in with it (look.css); what one types later is just there
        dialog.classList.add('opening');
        dialog.showModal();
        // What was typed last time is still there, selected
        panel.input.focus();
        panel.input.select();
        panel.run().then(function () {
            setTimeout(function () { dialog.classList.remove('opening'); }, 500);
        });
    }

    if (toggle) {
        toggle.addEventListener('click', open);
        // Fetch the index as soon as the pointer is on the button
        ['pointerenter', 'focus'].forEach(function (type) {
            toggle.addEventListener(type, function () {
                if (dialog) loadIndex(dialog.querySelector('[data-search-root]').dataset.searchIndexUrl).catch(function () {});
            }, { once: true });
        });
        toggle.setAttribute('aria-keyshortcuts', '/');
        if (toggle.title) toggle.title += ' (/)';
    }

    // "/" from anywhere outside a text field, as on GitHub or MDN. With a Chinese input method on, that
    // key reports what the IME would type ("ㄥ" in Zhuyin, "、" or "／" in Pinyin, or "Process"), so the
    // physical key also counts when it isn't typing another ASCII character (on a German layout it is
    // "-") and Shift is up (Shift+/ is "？").
    function isSlash(e) {
        return e.key === '/' || (e.code === 'Slash' && !e.shiftKey && !/^[\x20-\x7e]$/.test(e.key));
    }
    document.addEventListener('keydown', function (e) {
        if (!isSlash(e) || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
        var t = e.target;
        if (t && (t.isContentEditable || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' ||
            (t.tagName === 'INPUT' && !/^(checkbox|radio|button|submit|reset|range|color|file|image)$/i.test(t.type)))) return;
        if (document.querySelector('dialog[open]')) return;
        e.preventDefault();
        open();
    });
}());
