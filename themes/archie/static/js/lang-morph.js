// From one language to the other, by meaning: when the language switch is pressed, the words a paragraph
// has in common with its translation (names, numbers, and the pairs below) stay on screen while the rest
// fades, travel to their place in the other version, and turn into its word on the way.
// The old page notes where they are (hold), the new page brings them home (play). Only transform and
// opacity move, so the browser doesn't lay out or paint anything meanwhile.
// After Chevalier et al., "Using Text Animated Transitions to Support Navigation in Document Histories"
// (CHI 2010), which does this between two revisions of a text.
(function () {
    var KEY = 'lang-morph';
    var OUT = 110, MOVE = 460, LIMIT = 44, FAR = 320;

    // Chinese = the beginnings of the English words for it. Longer Chinese words first where one holds
    // another. A word missing here only fades; add pairs freely.
    var PAIRS = ('蘇黎世聯邦理工學院=eth 蘇黎世=zurich 瑞士=swiss,switzerland 歐洲=europe 台灣=taiwan 國外=abroad 國際=international 德國=german ' +
        '交換生=exchange 交換=exchange 申請=appl 面試=interview 考試=exam,test 考卷=exam,paper 試題=problem 題目=problem,question 問題=problem,question,issue ' +
        '課程=course,class 上課=class,lecture 作業=homework,assignment 專題=project 報告=report,presentation 簡報=slide,presentation 期中=midterm 期末=final 學期=semester 學年=year ' +
        '成績=grade,score 分數=score,grade,point 級分=point 學分=credit 教授=professor,prof 老師=teacher 助教=ta,tas 同學=classmate,student 學生=student 朋友=friend 大家=everyone ' +
        '交大=nycu 清大=nthu 成大=ncku 台大=ntu 陽明交大=nycu 大學=university,college 高中=high 學校=school 武陵=wuling 科學班=science 科展=science,fair 旺宏=macronix ' +
        '資工=cs,computer 線性代數=linear,algebra 生涯=career 計算機=computer 大一=freshman 飛雞=flappy 電機=ee,electrical 數學=math 物理=physics 英文=english 國文=chinese 中文=chinese 自然=science 托福=toefl 學測=gsat 志願=choice 名額=spot 備審=portfolio ' +
        '宿舍=dorm,housing 房間=room 廚房=kitchen 交通=transport,transit 火車=train 公車=bus 機場=airport 護照=passport 簽證=visa 保險=insurance 銀行=bank 超市=supermarket 便宜=cheap 生活=life,living 旅行=travel,trip 城市=city ' +
        '時間複雜度=complexity 複雜度=complexity 演算法=algorithm 算法=algorithm 程式碼=code 程式=program,code 函數=function 變數=variable 陣列=array 矩陣=matrix,matrices 資料=data 網路=network,internet 網站=website,site 網頁=page 電腦=computer 機器人=robot,bot 無人機=drone 影片=video 圖片=image,picture 文件=document,doc 檔案=file 部落格=blog 語法=syntax 安裝=install 輸入=input 輸出=output 範例=example,sample 測試=test 語言=language ' +
        '三角形=triangle 碎形=fractal 證明=proof,prove 定理=theorem 定律=law 引力=gravit 電荷=charge 庫侖=coulomb 牛頓=newton 距離=distance 整數=integer 多項式=polynomial 方程=equation 微分=derivative 座標=coordinate 光線=ray,light 渲染=render 場景=scene 材質=material 論文=paper 研究=research 實驗=experiment 實驗室=lab 模型=model ' +
        '比賽=contest,competition 競賽=competition,contest 評審=judge 獎=award,prize 作品=work,project 經驗=experience 心得=reflection,review,thoughts 回顧=look,looking,recap 準備=prepar 練習=practice,practic 推薦信=letter,recommendation 推薦=recommend 興趣=interest 機會=opportunit,chance 建議=suggest,advice,recommend 計畫=plan,program 文章=post,article 介紹=intro 主題=topic 活動=activit,event 感謝=thank 開心=happy 緊張=nervous 超級=super 直接=direct 小時=hour 分鐘=minute 禮拜=week 早上=morning 晚上=evening,night 第一=first 第二=second 第三=third 最後=last,final 原因=reason 結果=result 方式=way,method 功能=feature 簡單=simple,easy 重要=important 難=hard,difficult')
        .split(' ').map(function (p, i) {
            var s = p.split('=');
            return { zh: s[0], en: s[1].split(','), id: 'p' + i };
        });
    var byZh = {};
    var heads = [];
    PAIRS.forEach(function (p) {
        byZh[p.zh] = p;
        p.en.forEach(function (e) { heads.push([e, p.en[0]]); });
    });
    var zhWords = PAIRS.map(function (p) { return p.zh; }).sort(function (a, b) { return b.length - a.length; });
    var TOKEN = new RegExp('(' + zhWords.join('|') + ')|([A-Za-zÀ-ž][A-Za-zÀ-ž0-9+#’\'-]*|\\d[\\d.,:/-]*\\d|\\d)', 'g');

    // What a word means here: every key it can be paired by
    function keys(zh, latin) {
        if (zh) return byZh[zh].en;
        var w = latin.normalize('NFKD').replace(/[\u0300-\u036f’']/g, '').toLowerCase();
        var out = ['=' + w];
        heads.forEach(function (h) {
            if (h[0].length < 4 ? w === h[0] || w === h[0] + 's' : w.indexOf(h[0]) === 0) out.push(h[0]);
        });
        return out;
    }

    var main = document.querySelector('main');
    var english = /^en/.test(document.documentElement.lang);
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    // The blocks of text, each with its number, so a paragraph finds its translation: by place in the whole
    // text, or, when the versions differ in length, by place under its heading
    function blocks() {
        var h = 0, n = 0;
        var list = Array.prototype.filter.call(main.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,td,th,figcaption,.tldr'), function (e) {
            return !e.closest('.toc, .post-nav, .katex-display, pre, dialog');
        });
        return list.map(function (e, i) {
            if (/^H\d/.test(e.tagName)) { h++; n = 0; }
            return { el: e, i: i, under: h + '.' + n++, of: list.length };
        });
    }

    // The words on screen that could travel
    function words(all) {
        var out = [];
        var H = innerHeight;
        blocks().some(function (b) {
            var r = b.el.getBoundingClientRect();
            if (r.bottom < 0 || r.top > H || !r.width) return false;
            var css = null;
            var walk = document.createTreeWalker(b.el, NodeFilter.SHOW_TEXT);
            var range = document.createRange();
            for (var node = walk.nextNode(); node; node = walk.nextNode()) {
                var p = node.parentElement;
                if (p.closest('h1,h2,h3,h4,h5,h6,p,li,td,th,figcaption,.tldr') !== b.el || p.closest('.katex, sup, code, .visually-hidden')) continue;
                TOKEN.lastIndex = 0;
                for (var m = TOKEN.exec(node.data); m; m = TOKEN.exec(node.data)) {
                    var k = keys(m[1], m[2]);
                    // In an English text every word is Latin: only those that look like names or have a pair
                    if (!all && english && k.length < 2 && !/[A-Z].*[A-Z]|\d/.test(m[0]) &&
                        !(/^[A-Z]/.test(m[0]) && /[a-z,] $/.test(node.data.slice(0, m.index)))) continue;
                    range.setStart(node, m.index);
                    range.setEnd(node, m.index + m[0].length);
                    var q = range.getClientRects();
                    if (q.length !== 1 || q[0].bottom < 0 || q[0].top > H) continue;
                    css = getComputedStyle(p);
                    out.push({
                        t: m[0], k: k, i: b.i, u: b.under, of: b.of,
                        x: q[0].left + q[0].width / 2, y: q[0].top + q[0].height / 2,
                        s: parseFloat(css.fontSize), f: css.fontFamily, w: css.fontWeight, c: css.color
                    });
                }
            }
            return false;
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
                img: src, name: src.split('/').pop().replace(/_hu_.*/, ''),
                x: r.left + r.width / 2, y: r.top + r.height / 2, s: r.width, h: r.height,
                css: 'object-fit:' + css.objectFit + ';background:' + css.backgroundColor + ';border-radius:' + css.borderRadius +
                    ';outline:' + css.outline + ';outline-offset:' + css.outlineOffset
            };
        });
    }

    function layer() {
        var l = document.createElement('div');
        l.className = 'morph';
        l.setAttribute('aria-hidden', 'true');
        document.body.appendChild(l);
        return l;
    }
    function put(parent, w) {
        if (w.img) {
            var i = new Image();
            i.decoding = 'sync';
            i.alt = '';
            i.style.cssText = w.css + ';width:' + w.s + 'px;height:' + w.h + 'px';
            i.src = w.img;
            parent.appendChild(i);
            return i;
        }
        var e = document.createElement('span');
        e.textContent = w.t;
        e.style.cssText = 'font:' + w.w + ' ' + w.s + 'px/1 ' + w.f + ';color:' + w.c;
        parent.appendChild(e);
        return e;
    }
    function at(parent, w) {
        var box = document.createElement('div');
        box.style.left = w.x + 'px';
        box.style.top = w.y + 'px';
        parent.appendChild(box);
        return box;
    }

    var speed = 1;
    function run(e, frames, ms, delay, easing) {
        return e.animate(frames, { duration: ms * speed, delay: (delay || 0) * speed, easing: easing || 'ease', fill: 'both' });
    }

    var held = null;
    function release() {
        if (!held) return;
        held.fade.cancel();
        held.layer.remove();
        held = null;
    }

    // The old page: keep the words, let the rest go. Answers with the words, and when to move on.
    function hold() {
        release();
        var list = pictures().concat(words(false).slice(0, 90));
        var l = layer();
        list.forEach(function (w) { put(at(l, w), w); });
        held = { layer: l, fade: run(main, [{ opacity: 1 }, { opacity: 0 }], OUT) };
        return { words: list, wait: OUT * speed };
    }

    // Lists keep their place too (posts: js/lang-switch.js, by section): the first row on screen
    function mark() {
        if (scrollY < 40 || document.querySelector('section.body')) return null;
        var b = blocks().filter(function (b) { return b.el.getBoundingClientRect().top > 60; })[0];
        return b && { i: b.i, of: b.of, top: b.el.getBoundingClientRect().top };
    }
    function goTo(m) {
        var b = m && blocks()[m.i];
        if (!b || b.of !== m.of) return;
        var bar = document.querySelector('.content > header');
        if (bar) {
            bar.setAttribute('data-nav-keep', '');
            setTimeout(function () { bar.removeAttribute('data-nav-keep'); }, 700);
        }
        scrollTo({ top: scrollY + b.el.getBoundingClientRect().top - m.top, behavior: 'instant' });
    }

    // The new page: start from the kept words, bring each to its place
    function play(from) {
        var root = document.documentElement;
        var mine = words(true);
        var shown = pictures(true);
        var used = new Set();
        var pairs = [];
        var rest = [];
        var first = from.filter(function (w) { return !w.img; })[0];
        var sameLength = mine[0] && first && mine[0].of === first.of;
        from.forEach(function (w) {
            var best = null;
            if (w.img) {
                shown.some(function (v) {
                    if (used.has(v) || v.name !== w.name) return false;
                    best = v;
                    return true;
                });
                // …with the file that is already there
                if (best) { used.add(best); best.img = w.img; pairs.push([w, best]); } else rest.push(w);
                return;
            }
            if (pairs.length < LIMIT) {
                mine.some(function (v) {
                    if (used.has(v) || (sameLength ? v.i !== w.i : v.u !== w.u)) return false;
                    if (!v.k.some(function (k) { return w.k.indexOf(k) !== -1; })) return false;
                    if (Math.abs(v.y - w.y) > FAR) return false;
                    best = v;
                    return true;
                });
            }
            if (best) { used.add(best); pairs.push([w, best]); } else rest.push(w);
        });

        var l = layer();
        var gone = document.createElement('div');
        gone.className = 'morph';
        l.appendChild(gone);
        rest.forEach(function (w) { put(at(gone, w), w); });
        run(gone, [{ opacity: 1 }, { opacity: 0 }], 160);

        var ease = 'cubic-bezier(0.45, 0.05, 0.15, 1)';
        pairs.forEach(function (p) {
            var a = p[0], b = p[1];
            var box = at(l, b);
            var k = a.s / b.s;
            run(box, [
                { transform: 'translate(' + (a.x - b.x) + 'px,' + (a.y - b.y) + 'px) scale(' + k + ')' },
                { transform: 'none' }
            ], MOVE, 0, ease);
            var to = put(box, b);
            if (a.img || a.t === b.t) return;
            var old = put(box, { t: a.t, s: b.s, f: a.f, w: a.w, c: a.c });
            run(old, [{ opacity: 1 }, { opacity: 0 }], MOVE * 0.5, MOVE * 0.12);
            run(to, [{ opacity: 0 }, { opacity: 1 }], MOVE * 0.5, MOVE * 0.3);
        });

        root.removeAttribute('data-morph');
        // The rest once the words are all but home, or each would show twice
        var last = run(main, [{ opacity: 0 }, { opacity: 1 }], 240, MOVE * 0.68);
        last.finished.then(function () {
            last.cancel();
            l.remove();
        }, function () { l.remove(); });
        return pairs.length;
    }

    window.langMorph = {
        hold: hold, play: play, release: release,
        slow: function (n) { speed = n; },
        calm: calm || !main || !main.animate
    };
    if (window.langMorph.calm) return;

    // Back to a page kept in the browser's memory: it was left with its text gone
    window.addEventListener('pageshow', release);

    // Fetch the other version when the pointer reaches the switch
    ['pointerenter', 'touchstart', 'focusin'].forEach(function (type) {
        var a = document.querySelector('a.lang-switch');
        if (a) a.addEventListener(type, function () {
            var p = document.createElement('link');
            p.rel = 'prefetch';
            p.href = a.href;
            document.head.appendChild(p);
        }, { once: true, passive: true });
    });

    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a.lang-switch, .translations a[data-same-post]');
        if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var h = hold();
        try {
            sessionStorage.setItem(KEY, JSON.stringify({ time: Date.now(), path: a.pathname, words: h.words, mark: mark() }));
        } catch (err) { release(); return; }
        e.preventDefault();
        setTimeout(function () { location.href = a.href; }, h.wait);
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
