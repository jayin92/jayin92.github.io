// From one language to the other, by meaning: when the language switch is pressed, the words a paragraph
// has in common with its translation (names, numbers, and the pairs below) stay on screen while the rest
// fades, travel to their place in the other version, and turn into its word on the way.
// The old page notes where they are (hold), the new page brings them home (play). Only transform and
// opacity move, so the browser doesn't lay out or paint anything meanwhile.
// After Chevalier et al., "Using Text Animated Transitions to Support Navigation in Document Histories"
// (CHI 2010), which does this between two revisions of a text. The timing follows what is known to help
// the eye keep hold of a moving thing: slow at both ends (Dragicevic et al., CHI 2011), one thing after the
// other and as little overlap as possible (Heer & Robertson, InfoVis 2007).
(function () {
    var KEY = 'lang-morph';
    var LINK = 'a.lang-switch, .translations a[data-same-post]';
    var OUT = 110, MOVE = 520, WAVE = 80, LIMIT = 60, FAR = 320;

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
        '標題=title 伺服器=server 資料夾=folder 指令=command 設定=setting,config 更新=update 連結=link 按鈕=button 使用者=user 畫面=screen 遊戲=game 排序=sort 字串=string 迴圈=loop 節點=node 錯誤=error,mistake 答案=answer 規則=rule 面積=area 曲線=curve 圓錐曲線=conic 質量=mass 速度=speed,velocity 能量=energy 電路=circuit 相機=camera 控制=control 視覺=vision 影像=image,video 深度=depth 訓練=train 學習=learn 神經網路=neural 體積=volume 平面=plane 直線=line 比例=ratio 性質=property,properties ' +
        '時間=time 地方=place 風景=view,scenery 天氣=weather 冬天=winter 夏天=summer 寒假=winter 暑假=summer 咖啡=coffee 晚餐=dinner 午餐=lunch 早餐=breakfast 食物=food 價格=price 費用=cost,fee 台幣=ntd 瑞士法郎=chf 手機=phone 行李=luggage 機票=ticket,flight 車票=ticket 週末=weekend 旅館=hotel 青旅=hostel 湖=lake 博物館=museum 地圖=map 門票=ticket 市中心=downtown,center 購物=shop ' +
        '台北=taipei 新竹=hsinchu 桃園=taoyuan 義大利=ital 法國=france,french 奧地利=austria 維也納=vienna 巴黎=paris 倫敦=london 日本=japan 美國=us,america 冰島=iceland 極光=aurora,northern 滑雪=ski 爬山=hik ' +
        '研究所=grad 博士=phd 碩士=master 畢業=graduat 學長=senior,upperclass 學姊=senior,upperclass 隊友=teammate 組員=teammate,member 講師=speaker,instructor 工作坊=workshop 營隊=camp 議程=session,talk 家人=family 目標=goal 未來=future 壓力=pressure,stress 挑戰=challenge 夢想=dream 失敗=fail 成功=succe,success 幸運=lucky 努力=effort,hard 能力=ability,skill 知識=knowledge 內容=content 部分=part 範圍=range,scope 運氣=luck 書=book 教材=material 筆記=note 名次=place,rank 獎金=prize,money 訓練=train ' +
        '比賽=contest,competition 競賽=competition,contest 評審=judge 獎=award,prize 作品=work,project 經驗=experience 心得=reflection,review,thoughts 回顧=look,looking,recap 準備=prepar 練習=practice,practic 推薦信=letter,recommendation 推薦=recommend 興趣=interest 機會=opportunit,chance 建議=suggest,advice,recommend 計畫=plan,program 文章=post,article 介紹=intro 主題=topic 活動=activit,event 感謝=thank 開心=happy 緊張=nervous 超級=super 直接=direct 小時=hour 分鐘=minute 禮拜=week 早上=morning 晚上=evening,night 第一=first 第二=second 第三=third 最後=last,final 原因=reason 結果=result 方式=way,method 功能=feature 簡單=simple,easy 重要=important 難=hard,difficult')
        .split(' ').map(function (p, i) {
            var s = p.split('=');
            return { zh: s[0], en: s[1].split(','), id: 'p' + i };
        });
    var byZh = {};
    var heads = [];
    PAIRS.forEach(function (p) {
        byZh[p.zh] = p;
        p.en.forEach(function (e) { heads.push(e); });
    });
    var zhWords = PAIRS.map(function (p) { return p.zh; }).sort(function (a, b) { return b.length - a.length; });
    var TOKEN = new RegExp('(' + zhWords.join('|') + ')|([A-Za-zÀ-ž][A-Za-zÀ-ž0-9+#’\'-]*|\\d[\\d.,:/-]*\\d|\\d)', 'g');

    // What a word means here: every key it can be paired by
    function keys(zh, latin) {
        if (zh) return byZh[zh].en;
        var w = latin.normalize('NFKD').replace(/[\u0300-\u036f’']/g, '').toLowerCase();
        var out = ['=' + w];
        heads.forEach(function (h) {
            if ((h.length < 4 ? w === h || w === h + 's' : w.indexOf(h) === 0) && out.indexOf(h) === -1) out.push(h);
        });
        return out;
    }

    var main = document.querySelector('main');
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var TEXT = 'h1,h2,h3,h4,h5,h6,p,li,td,th,figcaption,time,.tldr';

    // The blocks of text, each with its number, so a paragraph finds its translation: by place in the whole
    // text, or, when the versions differ in length, by place under its heading
    function blocks(root) {
        var h = 0, n = 0;
        var list = Array.prototype.filter.call(root.querySelectorAll(TEXT), function (e) {
            return !e.closest('.toc, .post-nav, .katex, pre, dialog, .visually-hidden');
        });
        return list.map(function (e, i) {
            if (/^H\d/.test(e.tagName)) { h++; n = 0; }
            return { el: e, i: i, under: h + '.' + n++, of: list.length };
        });
    }
    function plain(b) { return b.el.textContent.replace(/\s+/g, ' ').trim(); }

    // The other version's text, when it is at hand (fetched as the pointer reaches the switch): block by block
    function twins(doc) {
        var there = doc.querySelector('main');
        if (!there) return null;
        var byPlace = {}, byHeading = {};
        blocks(there).forEach(function (b) { byPlace[b.of + ':' + b.i] = b; byHeading[b.under] = b; });
        return function (b) { return byPlace[b.of + ':' + b.i] || byHeading[b.under]; };
    }

    // The words of a block that could travel. whole: every piece of it, for a line that is the same in both
    function tokens(b, whole) {
        var out = [];
        if (b.el.tagName === 'TIME') {
            if (b.el.firstChild) out.push({ node: b.el.firstChild, from: 0, t: b.el.textContent, k: ['time'] });
            return out;
        }
        var walk = b.el.ownerDocument.createTreeWalker(b.el, NodeFilter.SHOW_TEXT);
        for (var node = walk.nextNode(); node; node = walk.nextNode()) {
            var p = node.parentElement;
            if (p.closest(TEXT) !== b.el || p.closest('.katex, sup, code, .visually-hidden')) continue;
            if (whole) {
                var piece = /\S+/g;
                for (var s = piece.exec(node.data); s; s = piece.exec(node.data)) {
                    out.push({ node: node, from: s.index, t: s[0], k: ['==' + s[0]] });
                }
                continue;
            }
            TOKEN.lastIndex = 0;
            for (var m = TOKEN.exec(node.data); m; m = TOKEN.exec(node.data)) {
                out.push({ node: node, from: m.index, t: m[0], k: keys(m[1], m[2]) });
            }
        }
        return out;
    }
    function meet(a, b) { return a.k.some(function (k) { return b.k.indexOf(k) !== -1; }); }

    // The words on screen, with their places. Given the other version, only those that have a partner
    // there; without it, all but the plain English ones (they rarely have one).
    function words(twin, all) {
        var out = [];
        var H = innerHeight;
        var english = /^en/.test(document.documentElement.lang);
        blocks(main).forEach(function (b) {
            var r = b.el.getBoundingClientRect();
            if (r.bottom < 0 || r.top > H || !r.width) return;
            var other = twin && twin(b);
            var same = other && plain(other) === plain(b);
            var list = tokens(b, same);
            if (other && !same) {
                var free = tokens(other);
                list = list.filter(function (w) {
                    var j = free.findIndex(function (v) { return meet(v, w); });
                    return j !== -1 && free.splice(j, 1);
                });
            } else if (!twin && !all && english) {
                list = list.filter(function (w) { return w.k[0] === 'time' || w.k.length > 1 || /[A-Z].*[A-Z]|\d/.test(w.t); });
            }
            list.forEach(function (w) {
                var range = document.createRange();
                range.setStart(w.node, w.from);
                range.setEnd(w.node, w.from + w.t.length);
                var q = range.getClientRects();
                if (q.length !== 1 || q[0].bottom < 0 || q[0].top > H) return;
                var css = getComputedStyle(w.node.parentElement);
                out.push({
                    range: range, t: w.t, k: w.k, i: b.i, u: b.under, of: b.of,
                    x: q[0].left + q[0].width / 2, y: q[0].top + q[0].height / 2, l: q[0].width,
                    s: parseFloat(css.fontSize), f: css.fontFamily, w: css.fontWeight, c: css.color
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

    // While a word travels, its own place in the text stays empty, so it never shows twice
    function cover(list) {
        if (!window.Highlight || !CSS.highlights) return false;
        if (!list) CSS.highlights.delete('morph');
        else CSS.highlights.set('morph', new (Function.prototype.bind.apply(Highlight, [null].concat(
            list.filter(function (w) { return w.range; }).map(function (w) { return w.range; })))));
        return true;
    }

    var held = null;
    function release() {
        if (!held) return;
        held.fade.cancel();
        held.layer.remove();
        cover(null);
        held = null;
    }

    // The old page: keep the words, let the rest go. Answers with the words, and when to move on.
    function hold(doc) {
        release();
        var twin = doc && twins(doc);
        var list = pictures().concat(words(twin).slice(0, 160));
        var l = layer();
        list.forEach(function (w) { put(at(l, w), w); });
        cover(list);
        held = { layer: l, fade: run(main, [{ opacity: 1 }, { opacity: 0 }], OUT) };
        return { words: list, wait: OUT * speed };
    }

    // Lists keep their place too (posts: js/lang-switch.js, by section): the first row on screen
    function mark() {
        if (scrollY < 40 || document.querySelector('section.body')) return null;
        var b = blocks(main).filter(function (b) { return b.el.getBoundingClientRect().top > 60; })[0];
        return b && { i: b.i, of: b.of, top: b.el.getBoundingClientRect().top };
    }
    function goTo(m) {
        var b = m && blocks(main)[m.i];
        if (!b || b.of !== m.of) return;
        var bar = document.querySelector('.content > header');
        if (bar) {
            bar.setAttribute('data-nav-keep', '');
            setTimeout(function () { bar.removeAttribute('data-nav-keep'); }, 700);
        }
        scrollTo({ top: scrollY + b.el.getBoundingClientRect().top - m.top, behavior: 'instant' });
    }

    function wholes(which) {
        return words(function (b) { return which[b.i] ? b : null; }).filter(function (w) { return /^==/.test(w.k[0]); });
    }

    // The new page: start from the kept words, bring each to its place
    function play(from) {
        var root = document.documentElement;
        var mine = words(null, true);
        // A line kept whole comes in pieces: cut ours the same way
        var whole = {};
        from.forEach(function (w) { if (w.k && /^==/.test(w.k[0])) whole[w.i] = 1; });
        if (Object.keys(whole).length) mine = mine.filter(function (v) { return !whole[v.i]; }).concat(wholes(whole));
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
            if (pairs.length < LIMIT || /^==/.test(w.k[0])) {
                var near = FAR;
                mine.forEach(function (v) {
                    if (used.has(v) || (sameLength ? v.i !== w.i : v.u !== w.u) || !meet(v, w)) return;
                    var far = Math.abs(v.y - w.y) + Math.abs(v.x - w.x) / 9;
                    if (far < near) { near = far; best = v; }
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

        // Down the page in a slight wave, slow at both ends
        var ease = 'cubic-bezier(0.45, 0, 0.15, 1)';
        pairs.forEach(function (p) {
            var a = p[0], b = p[1];
            var box = at(l, b);
            var wait = WAVE * Math.max(0, Math.min(1, b.y / innerHeight));
            var same = !a.img && a.t === b.t;
            var stem = !a.img && !same && /^[A-Za-z]{2}/.test(b.t) && (a.t.indexOf(b.t) === 0 || b.t.indexOf(a.t) === 0);
            // The two versions set English in slightly different sizes: go by the width where the word is the same
            var k = same ? a.l / b.l : a.s / b.s;
            var x = a.x - b.x, y = a.y - b.y;
            if (stem) x = (a.x - a.l / 2) - (b.x - k * b.l / 2);
            if (Math.abs(x) + Math.abs(y) > 0.5 || Math.abs(k - 1) > 0.002) {
                run(box, [
                    { transform: 'translate(' + x + 'px,' + y + 'px) scale(' + k + ')' },
                    { transform: 'none' }
                ], MOVE, wait, ease);
            }
            // The languages order their words differently. Two that change places on a line step around each
            // other, the one passing to the right above, the other below.
            var over = !a.img && pairs.filter(function (q) {
                return q !== p && !q[0].img && Math.abs(q[0].y - a.y) < a.s && Math.abs(q[1].y - b.y) < b.s &&
                    (q[0].x - a.x) * (q[1].x - b.x) < 0;
            })[0];
            if (over) {
                run(box, [
                    { translate: '0 0', easing: 'ease-in-out' },
                    { translate: '0 ' + (over[0].x > a.x ? -0.5 : 0.5) * b.s + 'px', offset: 0.4, easing: 'ease-in-out' },
                    { translate: '0 0', offset: 0.88 },
                    { translate: '0 0' }
                ], MOVE, wait, 'linear');
            }
            if (a.img || same) { put(box, b); return; }
            // The same word with another ending: only the ending comes or goes
            if (stem) {
                var more = b.t.length > a.t.length;
                var base = put(box, b), tail = document.createElement('i');
                tail.textContent = (more ? b.t : a.t).slice(Math.min(a.t.length, b.t.length));
                if (more) base.firstChild.data = a.t;
                base.appendChild(tail);
                if (!more) tail.className = 'over';
                run(tail, [{ opacity: more ? 0 : 1 }, { opacity: more ? 0 : 1, offset: 0.2 }, { opacity: more ? 1 : 0, offset: 0.5 }, { opacity: more ? 1 : 0 }], MOVE, wait, 'linear');
                return;
            }
            // One word becomes the other where it moves fastest, stretched to the other's length, so the two
            // are the same size while both are seen
            var old = put(box, { t: a.t, s: b.s, f: a.f, w: a.w, c: a.c });
            var to = put(box, b);
            var q = Math.max(0.5, Math.min(2, b.l / (a.l / k)));
            run(old, [{ opacity: 1, transform: 'none' }, { opacity: 1, offset: 0.14 }, { opacity: 0, offset: 0.4 }, { opacity: 0, transform: 'scaleX(' + q + ')' }], MOVE, wait, 'linear');
            run(to, [{ opacity: 0, transform: 'scaleX(' + 1 / q + ')' }, { opacity: 0, offset: 0.2 }, { opacity: 1, offset: 0.46 }, { opacity: 1, transform: 'none' }], MOVE, wait, 'linear');
        });

        // The switch itself turns over to the other name
        var name = document.querySelector('.content > header a.lang-switch');
        if (name) {
            run(name, [{ opacity: 0, transform: 'translateY(45%)' }, { opacity: 1, transform: 'none' }], 260, 60, 'cubic-bezier(0.2, 0.7, 0.3, 1)')
                .finished.then(function (n) { n.cancel(); }, function () {});
        }

        var covered = cover(pairs.map(function (p) { return p[1]; }));
        root.removeAttribute('data-morph');
        // The rest once the words are all but home. Where a browser can't leave their places empty, they
        // fade out over the text at the end.
        var last = run(main, [{ opacity: 0 }, { opacity: 1 }], 240, MOVE * 0.68 + WAVE * 0.6, 'ease-out');
        var end = MOVE + WAVE;
        var off = covered ? run(l, [{ opacity: 1 }, { opacity: 1 }], end) : run(l, [{ opacity: 1 }, { opacity: 0 }], 160, end - 60);
        function done() {
            last.cancel();
            cover(null);
            l.remove();
        }
        Promise.all([last.finished, off.finished]).then(done, done);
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

    // Read the other version when the pointer reaches the switch: only words with a partner stay then, and
    // the page itself comes from the cache
    var other = null, asked = '';
    function look(e) {
        var a = e.target.closest && e.target.closest(LINK);
        if (!a || asked === a.href) return;
        asked = a.href;
        fetch(a.href).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
            if (t) other = { path: a.pathname, doc: new DOMParser().parseFromString(t, 'text/html') };
        }).catch(function () { asked = ''; });
    }
    ['pointerover', 'touchstart', 'focusin'].forEach(function (type) {
        document.addEventListener(type, look, { passive: true });
    });

    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest(LINK);
        if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var h = hold(other && other.path === a.pathname ? other.doc : null);
        try {
            sessionStorage.setItem(KEY, JSON.stringify({ time: Date.now(), path: a.pathname, words: h.words, mark: mark() }, function (key, v) {
                return key === 'range' ? undefined : v;
            }));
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
