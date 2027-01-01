---
title: "在 Token 無限的時代，什麼值得我們研究？"
date: 2026-12-27T01:45:00+08:00
description: 為什麼我想用博士班的時間研究 Umwelt
tags:
  - Research
  - AI
  - Robotics
  - PhD
  - Thoughts
teaser: /image/infinite-tokens/unicorn-purifies-water.jpg
teaserCaption: "同一條溪，許多種 Umwelt。"
teaserCredit: "《獨角獸淨化水源》（1495–1505），[大都會藝術博物館](https://www.metmuseum.org/art/collection/search/467638)"
teaserFocus: whole
cover: /image/infinite-tokens/unicorn-cover.jpg
aiTranslated: true
translator: Gemini 4 Neon
cite: true
draft: false
---

兩個星期前，我去臺北流行音樂中心看了顏社（Kao Inc.）主辦的 K21 演唱會。{{< footnote >}}[K21](https://www.tmc.taipei/tw/blog/show/K21) 是顏社二十一週年演唱會，2026 年 12 月 12、13 日演出。{{< /footnote >}}這場演唱會集結了顏社所有的歌手，不管是已經離開廠牌的，還是新加入的都齊聚一堂。那場演出讓我非常震撼，勾起了我滿滿的童年回憶，也讓我想起自己第一次聽他們歌的樣子。我不認為再強大的 VLM 能感受到我當時的感受，因為我擁有 VLM 所沒有的感官與記憶。我想研究的，是一種相較於其他生物、擁有更優越 *Umwelt* 的智慧——但現在大多數的 AI 研究，卻正朝著一個截然不同的方向狂奔。

{{<figure src="/image/infinite-tokens/k21-concert.jpg" alt="K21 的舞臺，紅色和紫色的燈光，穿白衣的表演者分站各處，前面是滿滿的觀眾" caption="臺北流行音樂中心的 K21 演唱會。">}}

隨著 VLM 的進步，我們已經開始看到它們在 3D 重建（3D reconstruction）、電腦操作（computer use），甚至機器人控制上展現出各種能力。據說這些模型在那些應用上的訓練資料並不多，卻依然湧現出如此誇張的能力。最近 Skydive{{< footnote >}}[Skydive](https://openai.com/index/meet-skydive/) 是 OpenAI 在 2026 年 12 月 14 日發表的功能，用說的就能操作電腦。OpenAI 自己公布的數字講的是操作電腦的速度；機器人的示範來自其他團隊，他們讓它去點自家機器人的控制面板。{{< /footnote >}} 的發表更是把邊界往前推了一大步：在我看來，它的低延遲、指令遵循能力，以及長上下文理解，已經比許多專為機器人任務訓練的基礎模型（foundation models）更強。

對我來說，我過去認為很重要的多數問題，現在都能靠大型 VLM 透過 agentic 的方式、反覆迭代修正來一步步逼近最終目標。這些問題過去之所以被視為「很難」，是因為要真正達到目標可能需要投入大量的工程心力。然而，只要有人手握無限的 token，就永遠可以讓 agent 自主組合各種元件去達成目標。因此，符合以下特徵的問題，應該都會（或終將）被 agent 自主解決：

1. **有具體且公平明確的目標**，例如：
   - （學術上）把社群公認的某個指標刷高
   - （個人上）滿足某個人的娛樂或享受
2. **很容易在模擬環境裡驗證**，例如：
   - 數學：用 Lean{{< footnote >}}[Lean](https://lean-lang.org/) 是一種程式語言，也是證明輔助工具。證明用它寫好之後，電腦就能檢查每一步。{{< /footnote >}} 就能瞬間驗證對錯
   - 寫程式：好的程式碼就是能通過 end-to-end test 或 unit test，或是交出一個符合需求的成果
3. **相關資料很容易收集或標註**，例如：
   - VLM 的訓練資料大多可以直接從網路上大量蒐集。
   - 機器人的操作（manipulation）資料雖然難一點，但也沒那麼難，因為現在越來越多公司靠雇傭人類遙操作員（human teleoperators）收集操作資料來賺錢。

有人可能會說，當 agent 不斷把結果往前推時，人類還是能從中學到一些東西（例如帶來啟發性的結果）。這確實沒錯，但符合上述特徵的問題最終還是會走向這兩個結果：

1. **被基礎模型大廠直接解決：** 以 Google 為例，把 Google 視為擁有無限 token 應該很合理；照上面的推論，只要他們想做，這些問題他們都解得掉（所以對大廠來說全都是唾手可得的目標）。那學界做這個的意義在哪裡？也許只是因為 Google 剛好不想做某個特定任務、對它沒興趣。我並無意貶低這些研究題目，每個人研究一個問題一定都有自己的理由；如果你真的很有興趣，當然可以去研究並試著解決它。但我們得承擔一個風險：也許哪天一覺醒來，科技巨頭就用你看不懂的方法，或砸下海量的資源（資料、token、算力基礎設施），把這些問題徹底解掉了。
2. **有一條定律：一個問題一旦有了 benchmark，它就死了**（<span lang="en">Goodhart’s Law</span> 古德哈特定律：「當一項指標變成目標時，它就不再是好指標」{{< footnote >}}這條定律以經濟學家 Charles Goodhart 命名，他在 1975 年寫下這個想法。這句話的寫法則出自人類學家 Marilyn Strathern 的〈<span lang="en">‘Improving ratings’: audit in the British University system</span>〉，*European Review* 5(3)，1997。{{< /footnote >}}）。這類問題對我來說比較沒有動力。我想做的，是還沒被既有 benchmark 框死、連怎麼定義與評估都還在探索中的開放問題。

我在博士班想研究的問題，是關於 ***Umwelt*（感官世界／環世界）**。這個概念是由生物學家 **Jakob von Uexküll** 提出的。{{< footnote >}}Jakob von Uexküll，*A Foray into the Worlds of Animals and Humans*（1934），<span lang="en">Joseph D. O’Neil</span> 英譯，University of Minnesota Press，2010。壁蝨就是這本書開頭的例子。{{< /footnote >}}*Umwelt* 指的是每種生物感知這個世界的方式，每種動物或生物都有自己截然不同的 *Umwelt*。有一種蟲子（壁蝨，tick）可以在樹上待上十到二十年，只為了等待散發出某種化學物質（丁酸，butyric acid）的動物經過；一旦感測到這種化學物質，牠就會從樹上掉下去，找到動物身上較溫暖的位置，吸血、產卵，然後死去。{{< footnote >}}Uexküll 寫道，羅斯托克的動物學研究所曾讓壁蝨在沒有進食的情況下活了 18 年。野外常見的壁蝨通常只活兩到三年。在他完整的描述裡，壁蝨還用到另外兩種簡單的感覺：靠皮膚感光知道該往哪裡爬，靠觸覺找到沒有毛的地方。{{< /footnote >}}對這種蟲子來說，牠的 *Umwelt* 就只有那個化學訊號和溫度；日夜更替、聲音、下雨、地震等等，對牠全都毫無意義。這個概念也帶出另一個想法：**一種感官只有在會影響你未來行動的時候，才具有意義。** 對壁蝨來說，聲音不重要，因為它不會改變牠的任何行動。

{{<figure src="/image/infinite-tokens/tick.jpg" alt="綠色植物上的壁蝨，腳向外伸" caption="植物上的壁蝨（*Ixodes ricinus*）。" credit="照片：[Arsen Vorobei](https://www.inaturalist.org/photos/73274534)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)">}}

講得有點遠了，那我真正想研究的問題到底是什麼？我想把機器人當成一個實驗平台，在上面裝上不同的感測器，讓它自由探索世界，去研究它在不同感測器組合下的 *Umwelt*（某些情況下我也會用「unified belief」來稱呼）。

> [!NOTE] 我說的 self-onboarding 是什麼
> **Self-onboarding** 是指機器人透過自己設計的動作，去理解一顆新感測器讀數的能力。這裡的「理解」，是指機器人在給定自己動作的情況下，能夠預測這顆感測器的讀數，即使是它沒試過的動作也一樣。
>
> 這個定義也有一些邊界情況，例如有些訊號改變並不是因為機器人自己的動作，而是因為環境變了。

這個問題非常有趣：

1. **網路上根本沒有這類大量資料。** 全新感測器的資料（以及搭配動作的配對資料）在世界上根本不存在，必須靠主動收集。我相信感測資料只有在機器人主動去收集時才有意義。
2. **裝上一顆新感測器後，機器人的行動會怎麼改變？**
3. **我們能不能研究不同感測器組合下的 unified belief？** 視障者沒有視覺，但他們依然擁有自己的 *Umwelt*，只是肯定跟明眼人不同。研究真實人類很困難，但研究機器人卻是做得到的。
4. **「感知（sensing）」這件事對我來說超酷的。** 狗的嗅覺比人類靈敏得多，牠們感受到的世界到底是什麼樣子，這件事非常神秘。如果我們能幫機器人裝上各種不同的感測器，並讓機器人做到 **self-onboard**，也許就能窺見，用一種我們沒有的感官去感受世界，會是什麼樣子。另外我也想特別提一下作者（Jan Koenderink）在《*Sentience*》一書{{< footnote >}}Jan Koenderink，*Sentience*，De Clootcrans Press，2019。{{< /footnote >}}中寫的：我們只有在「預期」跟感測器的「真實讀數」對不上的時候，才會真正從訊號中學到東西。

{{<figure src="/image/infinite-tokens/bidens-uv.jpg" alt="同一朵花的兩張照片：可見光下整朵是黃色，紫外線下外圈淺、中央深" caption="同一朵花，左邊是我們的 Umwelt，右邊是蜜蜂看得到的紫外線。" credit="照片：[Schulte 等人，2019](https://doi.org/10.3762/bjnano.10.45)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，經裁切">}}

我相信這是一個存在已久的問題；以前之所以很難研究，是因為我們沒有一個夠好的平台來收集感測資料。但現在，隨著 VLM agent 和機器人控制策略（如 VLA、WAM、類 Ora 模型{{< footnote >}}VLA（vision-language-action）模型從機器人看到的畫面和聽到的指令直接產生動作。WAM（world action model）還會預測世界接下來怎麼變。[Ora](https://ora-omni.github.io/) 由 Amazon FAR 推出，把推理和動作寫在同一串 token 裡。{{< /footnote >}}）不斷進步，機器人已經能自己收集 self-onboarding 所需的資料，並執行有意義的動作。

有人可能會反駁：那我們幹嘛不直接收集一大堆各種感測器的多模態資料，然後訓練一個大型 Transformer 把它們全吃進去——就像現在訓練 VLM（加上影片和音訊）一樣？之後想研究 *Umwelten*，只要在訓練時把某些模態留空，再去檢查模型到底學到了什麼就好。然而，對於像觸鬚、雷達或超音波這類非人類感官，網路上幾乎沒有任何資料。就算是像嗅覺或觸覺這類感官，單純花錢雇人類遙操作員也行不通：人類要嘛天生沒有這些感官，要嘛在遙操作當下根本無法直接感受到機器人感測器正在經歷的訊號，因此他們示範出來的動作永遠不會對那些訊號做出反應。相反地，這必須由機器人自己主動做出動作、收集屬於自己的「感知—動作配對（perception-action pairs）」，把機器人本身當作資料收集的平台。

對於那些還沒被我說服的人，我想說的是：這個問題最終會引領我們走向一種更貼近人類體驗的智慧。從輸入的角度來看，人類跟 VLM 最大的差別，在於人類擁有遠比 VLM 強大得多的感知能力。因此我相信，透過研究 self-onboarding 和多模態學習，我們應該能打造出更接近、甚至超越人類世界體驗的智慧——它們能運用從真實世界各種感測器收集到的所有資訊，對世界做出更好的估計、擁有更豐富的 *Umwelt*（雖然在《*Sentience*》書中，Jan Koenderink 反對這個觀點——他主張不存在所謂的「上帝視角（<span lang="en">God’s Eye</span>）」，也不存在客觀的世界狀態{{< footnote >}}他在一篇短評〈The all seeing eye?〉裡也談過這一點，見 [*Perception* 43，2014](https://doi.org/10.1068/p4301ed)。{{< /footnote >}}），但我仍然相信 *Umwelt* 是有層次之分的；舉例來說，人類的 *Umwelt* 就比我前面提到的那隻壁蝨更豐富，因為我們能理解更多訊號——好比我們能在演唱會現場感受音樂裡細膩的情感、被舞蹈打動、也能享受美食。我相信人類之所以特別，正是因為我們擁有這麼多感官；而我想透過把機器人當作平台，甚至進一步設計能收集世間各種資訊的感測器，來研究這些感官。

總結來說，這就是我真心想花博士班幾年去研究的問題。如果我們能打造出更懂得感知與體會這個世界的智慧——不只是靠網路上的文字與像素，而是透過主動的實體經驗——我相信新的能力會自然湧現，機器人也將會做出超乎我們想像的行動。

還有一些我不知道答案的問題：

1. Jan Koenderink 和 von Uexküll 都主張，沒有哪個 *Umwelt* 天生比另一個優越。{{< footnote >}}Uexküll 的說法大意是：所有動物，從最簡單的到最複雜的，都以同樣完美的程度嵌在自己的環境裡（*A Foray*，第 50 頁）。{{< /footnote >}}但我覺得這要看一個智慧想達成的目標範圍有多大。如果壁蝨唯一的目標是生存和繁殖，牠的 *Umwelt* 完全夠用，但畫畫、做菜、創作音樂和藝術就不可能了。從這個角度來看，有些 *Umwelt* 確實更豐富，能做到的事也更多。舉例來說，一個同時擁有人類視覺和狗的嗅覺的 agent，它的 *Umwelt* 會比只有其中一種更豐富；這些感官一旦 onboard 完成，它就能馬上察覺隱藏的線索，不需要侵入式的試錯，也能完成更多種行動。
