// Switching a post's language keeps the reader at the same place: links marked data-same-post (the
// nav switch, "Read in English") note the section on screen and how far into it one is, and the
// other version opens there. Translations have the same headings; if the numbers differ, the
// distance through the whole text is used instead.
(function () {
    var KEY = 'lang-switch';
    var body = document.querySelector('section.body');
    var header = document.querySelector('.content > header');

    // The next page brings the text into focus instead of just fading (partials/header.html, look.css)
    document.addEventListener('click', function (e) {
        if (!e.target.closest || !e.target.closest('a.lang-switch')) return;
        try { sessionStorage.setItem('lang-focus', Date.now()); } catch (err) {}
    });

    if (!body || !header) return;

    // Edges of the sections: page top, each heading, end of the text
    function edges() {
        var list = [0];
        body.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach(function (h) {
            list.push(h.getBoundingClientRect().top + window.scrollY);
        });
        list.push(body.getBoundingClientRect().bottom + window.scrollY);
        return list;
    }

    // The line one reads at, a little below the bar
    var LINE = header.offsetHeight + 40;

    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[data-same-post]');
        if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (window.scrollY < 40) return;
        var list = edges();
        var y = window.scrollY + LINE;
        var i = 0;
        while (i < list.length - 2 && list[i + 1] <= y) i++;
        var last = list[list.length - 1];
        try {
            sessionStorage.setItem(KEY, JSON.stringify({
                path: a.pathname,
                time: Date.now(),
                count: list.length,
                section: i,
                part: Math.min(1, (y - list[i]) / Math.max(1, list[i + 1] - list[i])),
                whole: Math.min(1, y / Math.max(1, last))
            }));
        } catch (err) {}
    });

    var spot = null;
    try {
        spot = JSON.parse(sessionStorage.getItem(KEY));
        sessionStorage.removeItem(KEY);
    } catch (err) {}
    if (!spot || spot.path !== location.pathname || Date.now() - spot.time > 15000) return;

    var moved = false;
    function go() {
        if (moved) return;
        var list = edges();
        var y = spot.count === list.length
            ? list[spot.section] + spot.part * (list[spot.section + 1] - list[spot.section])
            : spot.whole * list[list.length - 1];
        window.scrollTo({ top: Math.max(0, y - LINE), behavior: 'instant' });
    }
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (type) {
        window.addEventListener(type, function () { moved = true; }, { passive: true, once: true });
    });

    header.setAttribute('data-nav-keep', '');
    go();
    // Again once the math is typeset and the fonts are in: both change the height of the text
    document.addEventListener('DOMContentLoaded', go);
    window.addEventListener('load', function () {
        go();
        setTimeout(function () { header.removeAttribute('data-nav-keep'); }, 300);
    });
})();
