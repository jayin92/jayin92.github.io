// Sticky header that slides away while scrolling down and comes back on scroll up.
(function () {
    var header = document.querySelector('.content > header');
    if (!header) return;

    var lastY = window.scrollY;
    var suppressShowUntil = 0;
    var queued = false;

    // Keyboard focus on a header link/button: the bar must stay on screen, or the focus ring is
    // invisible. (:focus-visible, so a mouse click on the theme switch doesn't pin the bar.)
    function keyboardFocusInside() {
        var el = document.activeElement;
        if (!el || el === document.body || !header.contains(el)) return false;
        try { return el.matches(':focus-visible'); } catch (e) { return true; }
    }

    function update() {
        var y = window.scrollY;
        var dy = y - lastY;
        header.classList.toggle('nav-pinned', y > 0);
        // After a language switch (lang-switch.js, lang-morph.js) the bar stays until the reader scrolls
        if (header.hasAttribute('data-nav-keep')) {
            header.classList.remove('nav-hidden');
            lastY = y;
            return;
        }
        if (y <= header.offsetHeight || keyboardFocusInside()) {
            header.classList.remove('nav-hidden');
        } else if (dy > 4) {
            header.classList.add('nav-hidden');
        } else if (dy < -4 && Date.now() > suppressShowUntil) {
            header.classList.remove('nav-hidden');
        }
        // Ignore tiny movements (trackpad jitter) so the bar doesn't flicker.
        if (Math.abs(dy) > 4) lastY = y;
    }

    window.addEventListener('scroll', function () {
        if (queued) return;
        queued = true;
        requestAnimationFrame(function () { queued = false; update(); });
    }, { passive: true });

    ['wheel', 'touchmove', 'keydown', 'mousedown'].forEach(function (type) {
        window.addEventListener(type, function () { header.removeAttribute('data-nav-keep'); }, { passive: true });
    });

    // Tab / Shift+Tab into the hidden bar: bring it back
    header.addEventListener('focusin', function () {
        header.classList.remove('nav-hidden');
    });

    // In-page jumps (table of contents, footnotes): keep the bar out of the way so it doesn't
    // cover the heading being jumped to, even when the jump goes upwards.
    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href^="#"]');
        if (!a) return;
        suppressShowUntil = Date.now() + 1200;
        header.classList.add('nav-hidden');
    });

    // Opened mid-page (a #heading link or restored scroll position): start hidden.
    if (window.scrollY > header.offsetHeight && !header.hasAttribute('data-nav-keep')) header.classList.add('nav-hidden');
    update();
})();
