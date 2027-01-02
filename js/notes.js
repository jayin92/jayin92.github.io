// Footnotes ([^1], {{< footnote >}}) beside the text, and previews of the rest.
// On wide screens every note stands in the right margin, level with its marker (the table of contents is
// on the left). Elsewhere, and for citations ({{< cite >}}), a small popover shows the note or the
// reference: on hover or focus with a mouse, on a tap on a touch screen, so readers needn't jump to the end.
(function () {
    var body = document.querySelector('section.body');
    if (!body) return;
    var hover = window.matchMedia('(hover: hover)').matches;
    // Must match the breakpoint in main.css
    var wide = window.matchMedia('(min-width: 1200px)');
    var pop = null, hideTimer = null, current = null;

    function content(a) {
        var id = decodeURIComponent(a.getAttribute('href').slice(1));
        var li = document.getElementById(id);
        if (!li) return null;
        var c = (li.querySelector('.ref-body') || li).cloneNode(true);
        c.querySelectorAll('.footnote-backref, .ref-backref').forEach(function (b) { b.remove(); });
        return c;
    }

    // ---- In the margin ----

    var notes = [];
    body.querySelectorAll('a.footnote-ref').forEach(function (a) {
        var c = content(a);
        if (!c) return;
        // A marker used twice has its note beside the first one
        if (notes.some(function (n) { return n.a.getAttribute('href') === a.getAttribute('href'); })) return;
        var note = document.createElement('aside');
        note.className = 'sidenote';
        // The same words are in the list at the end, which is what a screen reader is sent to
        note.setAttribute('aria-hidden', 'true');
        var number = document.createElement('span');
        number.className = 'sidenote-number';
        number.textContent = a.textContent;
        note.appendChild(number);
        var text = document.createElement('div');
        while (c.firstChild) text.appendChild(c.firstChild);
        text.querySelectorAll('a').forEach(function (l) { l.tabIndex = -1; });
        note.appendChild(text);
        body.appendChild(note);
        function mark(on) { a.classList.toggle('on', on); note.classList.toggle('on', on); }
        [a, note].forEach(function (e) {
            e.addEventListener('mouseenter', function () { mark(true); });
            e.addEventListener('mouseleave', function () { mark(false); });
        });
        notes.push({ a: a, note: note });
    });
    // Each level with its marker, or right under the note before it
    function place() {
        if (!notes.length || !wide.matches) return;
        var top = body.getBoundingClientRect().top, free = -Infinity;
        var at = notes.map(function (n) { return [n.a.getBoundingClientRect().top - top, n.note.offsetHeight]; });
        notes.forEach(function (n, i) {
            var y = Math.max(at[i][0] - 4, free);
            n.note.style.top = y + 'px';
            free = y + at[i][1] + 14;
        });
    }
    if (notes.length) {
        body.classList.add('has-sidenotes');
        place();
        // Fonts, pictures and formulas move the text after this
        if (window.ResizeObserver) new ResizeObserver(place).observe(body);
        else window.addEventListener('resize', place);
        wide.addEventListener('change', place);
        if (document.fonts) document.fonts.ready.then(place);
    }
    function beside(a) { return wide.matches && a.classList.contains('footnote-ref') && notes.length; }

    // ---- In a popover ----

    function show(a) {
        clearTimeout(hideTimer);
        if (current === a || beside(a)) return;
        hide();
        var c = content(a);
        if (!c) return;
        pop = document.createElement('div');
        pop.className = 'note-popover';
        pop.setAttribute('role', 'tooltip');
        pop.id = 'note-popover';
        while (c.firstChild) pop.appendChild(c.firstChild);
        pop.addEventListener('mouseenter', function () { clearTimeout(hideTimer); });
        pop.addEventListener('mouseleave', hideSoon);
        document.body.appendChild(pop);
        a.setAttribute('aria-describedby', 'note-popover');
        current = a;
        // Below the marker, nudged to stay inside the viewport; above it if there's no room below.
        var r = a.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
        var left = Math.min(Math.max(r.left + r.width / 2 - w / 2, 16), document.documentElement.clientWidth - w - 16);
        var top = r.bottom + 6;
        if (top + h > window.innerHeight - 8 && r.top - h - 6 > 8) top = r.top - h - 6;
        pop.style.left = left + window.scrollX + 'px';
        pop.style.top = top + window.scrollY + 'px';
    }
    function hide() {
        clearTimeout(hideTimer);
        if (pop) pop.remove();
        if (current) current.removeAttribute('aria-describedby');
        pop = current = null;
    }
    function hideSoon() {
        clearTimeout(hideTimer);
        hideTimer = setTimeout(hide, 200);
    }

    body.querySelectorAll('a.footnote-ref, .cite a').forEach(function (a) {
        if (hover) {
            a.addEventListener('mouseenter', function () { show(a); });
            a.addEventListener('mouseleave', hideSoon);
            a.addEventListener('focus', function () { show(a); });
            a.addEventListener('blur', hideSoon);
        }
        a.addEventListener('click', function (e) {
            // The note is in view already
            if (beside(a)) { e.preventDefault(); return; }
            if (hover) { hide(); return; }
            e.preventDefault();
            if (current === a) hide(); else show(a);
        });
    });
    if (!hover) document.addEventListener('click', function (e) {
        if (pop && !pop.contains(e.target) && !(current && current.contains(e.target))) hide();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
    window.addEventListener('resize', hide);
})();
