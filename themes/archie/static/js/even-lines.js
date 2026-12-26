// Phones, Chinese posts: text is justified, but a line that ends early because the next word is a long
// English one ("Heterogeneous") would be torn apart to reach the margin. Such a line keeps its natural
// width instead: an empty box as wide as the missing part goes at its end, so there is nothing left to
// spread. Line breaks don't move, and the box adds nothing to copied text. Other lines stay justified.
(function () {
    var phone = window.matchMedia('(max-width: 768px)');
    var areas = document.querySelectorAll('.tldr:lang(zh), .body:lang(zh)');
    if (!areas.length || !document.createRange) return;
    var CJK = /[\u2e80-\u303f\u3040-\u9fff\uf900-\ufaff\uff00-\uff60]/;
    // The most a gap may grow, in em: between two Chinese characters, and at a space
    var MAX_CJK = 0.14, MAX_SPACE = 0.35;
    var root = document.documentElement, range = document.createRange(), first = null, seen = '';

    // Some engines (WebKit on Linux) only widen spaces, never the gaps between Chinese characters
    var test = document.createElement('p');
    test.lang = 'zh';
    test.textContent = '中中';
    test.style.cssText = 'position:absolute;visibility:hidden;width:4em;margin:0;padding:0;text-align:justify;text-align-last:justify';
    document.body.appendChild(test);
    range.setStart(test.firstChild, 1);
    range.setEnd(test.firstChild, 2);
    if (range.getBoundingClientRect().right < test.getBoundingClientRect().right - 4) MAX_CJK = 0;
    test.remove();

    function box(node, i) {
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        var rects = range.getClientRects();
        return rects.length ? rects[rects.length - 1] : null;
    }
    function clear() {
        document.querySelectorAll('.line-end').forEach(function (el) {
            var parent = el.parentNode;
            el.remove();
            parent.normalize();
        });
    }
    // Text nodes of each justified block, nested blocks apart
    function blocks() {
        var map = new Map();
        areas.forEach(function (area) {
            var walk = document.createTreeWalker(area, NodeFilter.SHOW_TEXT), node;
            while ((node = walk.nextNode())) {
                var block = node.data.trim() && node.parentElement.closest('p, li, dd, blockquote, pre, table, figure, .katex, .tldr');
                if (!block || !/^(P|LI|DD|BLOCKQUOTE)$/.test(block.tagName) && !block.classList.contains('tldr')) continue;
                if (!map.has(block)) {
                    if (getComputedStyle(block).textAlign !== 'justify') map.set(block, null);
                    else map.set(block, []);
                }
                if (map.get(block)) map.get(block).push(node);
            }
        });
        return map;
    }
    function looseEnds(block, nodes, out) {
        var style = getComputedStyle(block), size = parseFloat(style.fontSize);
        var edge = block.getBoundingClientRect().right - parseFloat(style.paddingRight) - parseFloat(style.borderRightWidth);
        var middle = null, text = '', last = null;
        function endLine() {
            var line = text.trim(), chinese = 0, spaces = 0;
            for (var i = 0; i < line.length; i++) {
                if (CJK.test(line[i])) chinese++;
                else if (/\s/.test(line[i])) spaces++;
            }
            var rect = last && box(last.node, last.at), missing = rect ? edge - rect.right : 0;
            if (missing > size / 2 && missing > size * (chinese * MAX_CJK + spaces * MAX_SPACE)) {
                out.push({ node: last.node, at: last.at + 1, width: Math.floor(missing) - 1 });
            }
        }
        nodes.forEach(function (node) {
            var from = 0, n = node.length;
            function on(i) { // is character i still on the current line?
                for (; i < n; i++) {
                    var r = box(node, i);
                    if (r && r.width) return r.top + r.height / 2 - middle < size * 0.8;
                }
                return true;
            }
            while (from < n) {
                if (middle === null || !on(from)) {
                    if (middle !== null) endLine();
                    text = '';
                    last = null;
                    for (var k = from, r = null; k < n && !(r && r.width); k++) r = box(node, k);
                    if (!r || !r.width) return;
                    middle = r.top + r.height / 2;
                }
                var low = from, high = n; // first character of the next line
                while (low < high) {
                    var mid = (low + high) >> 1;
                    if (on(mid)) low = mid + 1; else high = mid;
                }
                var part = node.data.slice(from, low), end = part.replace(/\s+$/, '').length;
                text += part;
                if (end) last = { node: node, at: from + end - 1 };
                from = Math.max(low, from + 1);
            }
        });
    }
    // Not before KaTeX has read its $…$ (it renders before `load`): a box inside one would hide the formula from it
    var ready = !document.querySelector('script[src*="katex"]') || document.readyState === 'complete';
    function run() {
        if (!ready) return;
        clear();
        if (!phone.matches) return;
        var ends = [], found = blocks(); // before the class, which hides the real alignment
        root.classList.add('measuring-lines');
        found.forEach(function (nodes, block) {
            if (!nodes) return;
            first = first || block;
            looseEnds(block, nodes, ends);
        });
        // Last to first, so an earlier position in the same text node stays valid
        var added = ends.reverse().map(function (e) {
            var el = document.createElement('span');
            el.className = 'line-end';
            el.style.width = e.width + 'px';
            if (e.at < e.node.length) e.node.splitText(e.at);
            e.node.parentNode.insertBefore(el, e.node.nextSibling);
            return el;
        });
        // One that would not stay on its line is worse than a wide gap
        added.filter(function (el) {
            var before = el.previousSibling, r = box(before, before.length - 1);
            return !r || Math.abs(el.getBoundingClientRect().bottom - r.bottom) > r.height / 2;
        }).forEach(function (el) { el.remove(); });
        root.classList.remove('measuring-lines');
    }

    run();
    // Again once the real fonts are in: until then the lines were measured in a fallback font
    if (document.fonts && document.fonts.addEventListener) {
        document.fonts.ready.then(run);
        document.fonts.addEventListener('loadingdone', run);
    }
    window.addEventListener('load', function () { ready = true; run(); watch(); });
    function watch() {
        if (!window.ResizeObserver || !first) return;
        // A turned phone, a new text size or a font changes the first paragraph; images loading don't
        new ResizeObserver(function () {
            var now = first.offsetWidth + ' ' + first.offsetHeight + ' ' + getComputedStyle(first).fontSize;
            if (seen && now !== seen) run();
            seen = now;
        }).observe(first);
    }
    window.addEventListener('beforeprint', clear);
    window.addEventListener('afterprint', run);
})();
