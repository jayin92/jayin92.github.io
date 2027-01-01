---
title: "Heuristic learning 能幫我們逃離 bitter lesson 嗎？"
date: 2027-01-01T20:50:00+08:00
description: 我對讓 coding agent 直接寫 policy、而不是靠訓練的看法
tags:
  - Research
  - AI
  - Robotics
  - Thoughts
teaser: /image/heuristic-learning/peacock-hand-washing-device.jpg
teaserCaption: "手寫的 policy，1315 年。"
teaserCredit: "《孔雀造型洗手裝置》，出自 al-Jazari《精巧機械裝置知識之書》（1315 年抄本），[克里夫蘭藝術博物館](https://www.clevelandart.org/art/1945.383.a)"
teaserFocus: whole
cover: /image/heuristic-learning/peacock-cover.jpg
aiTranslated: true
translator: Gemini 4 Neon
cite: true
draft: false
---

首先，我是 bitter lesson（苦澀的教訓）{{< cite "sutton2019bitter" >}}的忠實信徒，而且我覺得大多數 AI 研究者現在也應該接受這一點了。不過，bitter lesson 其實讓人有點難過；從各種角度來看它都是真的，從 NLP、電腦視覺{{< footnote >}}Vincent Sitzmann 在〈[The flavor of the bitter lesson for computer vision](https://www.vincentsitzmann.com/blog/bitter_lesson_of_cv)〉裡提出過這個觀點：像 3D 重建這類任務，只是過去我們因為解得出來而挑的中繼問題，他預期未來直接從感知對應到動作的模型會取代它們。{{< /footnote >}}，到現在連機器人領域也是如此。自從 VGGT{{< cite "wang2025vggt" >}} 發表之後，我開始相信，只要是資料量充足的任務，直接訓練一個神經網路（NN，更具體地說是 Transformer）就對了。對我來說，這對學界研究者是個很令人難過的處境，因為在 bitter lesson 的前提下，這個典範等於在告訴我們，不該去設計多精妙的演算法或技巧（一般來說，我們可以把這些叫做有用的「人類 inductive bias」，也就是歸納偏差）：能 scale 的方法終究會打敗不能 scale 的方法，就算後者設計得再巧妙也一樣。這也導出一個結論：如果學界把重心放在那些本來就有很多資料的任務上，我們贏不了那些有資源去收集所有資料、再拿來訓練大模型的大公司或新創。

在我上一篇文章〈[在 Token 無限的時代，什麼值得我們研究？](/posts/infinite-tokens/)〉裡，我也提過這一點，我相信為了逃離 bitter lesson 的魔咒，我們應該把焦點放在「很難收集資料」的任務上。不過，我覺得最近一篇爆紅的文章，或許能幫我們更進一步地逃離這個魔咒。

## 寫程式碼，而不是訓練模型

最近，Jiayi Weng 的一篇部落格文章在 X 上爆紅。在〈Beating Neural Nets with Code〉{{< cite "weng2026beating_neural_networks_with_code" >}}裡，Jiayi 力推一個叫做「heuristic learning」（啟發式學習）的想法。與其訓練神經網路，他讓一個很強的 coding agent（6.3 Astra）直接觀察 ImageNet 資料並寫出程式碼，在不使用神經網路或梯度下降（gradient descent）的情況下，就在 ImageNet 分類上超越了最初的 AlexNet{{< cite "krizhevsky2012imagenet" >}}（top-1 準確率 66.0% 對上 56.5%）。他文章裡的另一個例子，是直接寫程式碼來玩 Atari 遊戲。跟 Agent57{{< cite "badia2020agent57" >}} 這個很強的深度強化學習（deep RL）agent 相比，這些程式碼贏了 19 款、平手 1 款、輸了 37 款{{< footnote >}}這是 57 款遊戲的平均分數。兩邊的遊玩設定並不完全相同（例如每款遊戲的開局方式），所以這不是嚴格的比較。{{< /footnote >}}。所以整體來說它並沒有打敗 deep RL，但對某些遊戲而言，光靠寫程式碼就已經夠了。

{{<figure src="/image/heuristic-learning/two-loops.png" alt="並排的兩個迴圈。訓練網路：跑一次網路、量誤差、微調每一個權重。Heuristic learning：跑一次程式、看哪裡出錯、由 agent 修改程式碼。" caption="訓練模型是微調每一個權重；在 heuristic learning 裡，則是由 agent 看哪裡出錯，直接改程式碼。">}}

那我們當初為什麼需要神經網路？對我來說，神經網路是從海量資料中萃取出隱藏的規則與關聯的好方法，因為人類不可能自己把那些資料全部看過一遍、再從中找出規律。但如果 coding agent 可以幫我們做這件事，把這些規律寫成程式碼，未必就比訓練一個神經網路差。我覺得這也是為什麼 heuristic learning 會在現在發生：其中一部分其實過去就做得到，只是要花的工程心力實在太多了。現在 agent 可以自己寫程式碼、自己跑、自己修。

Michael Black 去年 11 月在[一則 X 貼文](https://x.com/Michael_J_Black/status/2118585264918368370)裡也提出過類似的觀點。他發現自己有時候會回頭用傳統方法：以前寫程式碼又慢又容易出錯，什麼都靠訓練很合理，但現在頂尖模型可以很快寫出並測試一個解法，而且這樣可能比收集資料再訓練模型還要快。換句話說，隨著 coding agent 越來越強，過去那些對人類來說很難實作的工程技巧，也許會變得簡單。我覺得這正是 heuristic learning 的想法。

{{< x user="Michael_J_Black" id="2118585264918368370" >}}

同樣的想法也出現在論文〈Pixel Code Policy〉{{< cite "jiang2026pixelcode" >}}裡。針對每一個機器人任務，作者把 50 筆示範資料交給同一個 coding agent，搭配同一份 prompt，請它寫出能直接根據相機畫面控制機器手臂的程式碼。在 15 個真實世界任務上，這套程式碼的平均成功率達到 84.7%，而 π0.5{{< cite "black2025pi05" >}} 則是 41.7%。我覺得這篇論文的故事站得住腳，因為 agent 寫出來的程式碼可以在純 CPU 上執行，而且速度夠快：每次呼叫不到 19 ms，而機器人的運作頻率是 15 Hz。用這種做法，我們就能省掉對本機 GPU 的需求；只需要一個雖然很複雜但夠穩健的 policy，來驅動機器人完成任務。

{{<figure src="/image/heuristic-learning/pixel-code-policy.png" alt="50 筆示範資料和一份不分任務的 prompt 送進頂尖 VLM，產出一個名為 policy.py、共 516 行的檔案" caption="Pixel Code Policy：輸入 50 筆示範資料與一份 prompt，輸出 `policy.py`。" credit="Hanxiao Jiang 等人，[專案程式碼庫](https://github.com/Jianghanxiao/PixelCodePolicy)，MIT License">}}

## 這不就只是 overfitting 嗎？

讀完這些文章和 Pixel Code Policy，再加上我自己最近做的一些實驗，我相信 heuristic learning 非常、非常有用，遠比現在一些研究者以為的還有用。有人可能會反駁說，heuristic learning 缺乏泛化能力，因為同一段程式碼換個光線條件可能就會失敗。但如果你曾經在 LIBERO{{< cite "liu2023libero" >}} 上玩過 π0.5，你會發現它其實也沒多穩健。它基本上就是對畫面 overfit，指令遵循能力也很差；如果你叫它去抓桌上的另一個物體，它還是會去抓它在訓練資料裡抓過的那一個。LIBERO-PRO{{< cite "zhou2025liberopro" >}} 改動了 LIBERO 裡的物體、位置和指令，也回報了 VLA 存在同樣的死背現象：原本分數超過 90% 的模型，可能會一路掉到 0%。

而且因為 VLA 是神經網路，我們很難去審查它、找出失敗的根本原因。但換成 code-as-policy 或 heuristic learning，那就是另一回事了。就拿剛才的光線例子來說：coding agent 可以先診斷這次失敗、找出根本原因。它可以直接讀程式碼，找出在不同光線條件下更穩健的物體偵測或分割方式。Pixel Code Policy 就真的試過這件事：在一間昏暗、有移動光源的房間裡，agent 只靠一筆新的示範資料，就重寫了程式裡的視覺部分{{< footnote >}}作者是用影片展示這件事的；論文裡並沒有報告它的成功率。{{< /footnote >}}。

我知道這個話題很有爭議：相信的人非常相信，不相信的人則會說：「這不就只是 overfitting 嗎？」這個質疑很合理，但我覺得兩者之間有一個很重要的差別。如果資料裡有捷徑（shortcut），神經網路沒有理由不去學它，而且我們可能永遠不會發現。這就像 Clever Hans（聰明的漢斯）{{< cite "pfungst1911cleverhans" >}}——那匹看起來會算術、但其實是在讀提問者肢體語言的馬。反過來說，agent 在看資料的時候就有辦法發現這個捷徑，進而避開它。就算它沒注意到這個捷徑，程式碼還是好審查得多。這一點我還沒完全驗證過，所以就先當成我個人的看法吧。

{{<figure src="/image/heuristic-learning/clever-hans.png" alt="一張黑白照片，一名留著鬍子、穿長外套的男子站在一匹馬旁邊，寫滿數字和字母的板子靠在磚牆上" caption="Clever Hans 和牠的主人 Wilhelm von Osten。" credit="出自 Pfungst 的著作（1911），取自[古騰堡計畫](https://www.gutenberg.org/ebooks/33936)">}}

## 程式碼就是 policy

此外，因為人類在深度學習時代之前就累積了大量手動調參數的經驗，agent 也能學會怎麼去調整這些參數。我覺得 heuristic learning 最吸引人的地方，在於我們想用什麼 inductive bias 都可以（拜託別害怕 inductive bias，我發現資料少的時候它真的很好用），而且可以把過去寫過的程式碼跟新任務的新程式碼組合起來。所以，如果我們持續推進這個想法，為機器人任務寫出越來越多的程式碼，我相信 one-shot 成功率跟泛化能力都會越來越高。而且這些程式碼非常容易審查，agent 也可以直接讀懂；我們不再需要一個專門的團隊去解釋神經網路的權重；程式碼本身就是 policy。

Jiayi 也提到，這樣做有機會避免災難性遺忘（catastrophic forgetting）。這對我來說非常合理：神經網路是一個黑盒子，所以當我們想改進一個 policy 時，很難知道我們該去動哪些權重。換成程式碼，我們很清楚自己改了哪一部分，所以維護一個 policy 就變成了維護一套軟體堆疊。到頭來，一個通用的 policy 可能就只是一個非常龐大的 codebase。

## 它真正該發光的地方

也有人可能會說，agent 幫 ImageNet 寫出來的程式碼，效率不如 SOTA 的神經網路方法；這點我同意。我覺得 heuristic learning 不太適合這個任務，因為影像是非常高維度的資料，裡面有大量對分類沒幫助的冗餘資訊，而且 ImageNet 的資料量夠大，在這裡訓練神經網路很划算。因此，我覺得 ImageNet 並不是測試 heuristic learning 的好題目；手內旋轉（in-hand rotation）要合適得多。我猜 Jiayi 會選 ImageNet，是因為它是 AI 社群最廣為人知的任務，很容易吸引大家的目光，而事實也證明：他是對的。但再說一次，我覺得 heuristic learning 真正該發光的地方，是那些資料很難收集、或是需要主動探索的任務，而機器人領域裡有非常多這類任務。就我的觀察，agent 不只擅長寫 heuristic 來挖出原始資料裡的隱藏資訊，也很擅長找出富含資訊量的動作。

現在 Jiayi 正在鼓勵研究者用 heuristic learning（不使用任何神經網路）去做出比舊方法更好的結果{{< footnote >}}Jiayi 在[一則較新的中文貼文](https://x.com/Trinkle23897/status/2138731170716414161)裡，把這個挑戰帶到實體機器人上：除了神經網路以外，什麼技巧都可以用。我覺得在真實世界的情況下，沒必要完全禁用神經網路，因為如果有需要而且有效，agent 也可以決定訓練一個。不過如果是為了好玩，那也沒關係。{{< /footnote >}}。在下面這則中文貼文裡，他說最近五個「solved JEPA」機器人 demo 也可以用這種方式完成，只需要大約 5 KB 的程式碼，完全不需要示範資料，並邀請大家一起加入。

{{< x user="Trinkle23897" id="2137792253796175998" >}}

我們也看到了一些讓人興奮的 demo，例如[只用 103 bytes 寫出來的手內旋轉 policy](https://github.com/DavidLXu/revo3-heuristic-learning)（模擬環境），還有另一篇叫做〈Coding Agents Are State-of-the-Art Computer Vision Models〉{{< cite "luo2026codevision" >}}的論文，作者讓 coding agent 透過寫程式碼來解九個視覺任務。在沒有訓練、也沒有呼叫任何其他模型的情況下，它在其中五個任務上打敗了專用的 CV 模型，包括點追蹤（point tracking）和絕對深度估計（metric depth）。

## 神經網路依然勝出的地方

別誤會我的意思：我並不是說神經網路不好，或是我們完全不該用它（我相信 Jiayi 也不是這樣想的）。但在資料稀缺的時候，heuristic learning 引入的 inductive bias，能提供比讓神經網路 overfit 好得多的泛化能力與表現。而如果我們已經有大量真實場景的資料（in-the-wild data），基本上涵蓋了整個資料分布，那訓練神經網路就能幫我們找出 heuristic 列舉不完的隱藏資訊與關聯。

{{<figure src="/image/heuristic-learning/data-and-code.png" alt="一張手繪草圖，畫出兩條對照資料量的曲線：資料少時 agent 寫的程式碼表現比較好，資料多時神經網路表現比較好" caption="我的看法：資料少就寫程式，資料多就訓練網路。">}}

其實還有一個中間路線：一個固定的方程式，裡面只帶少數幾個可訓練參數。我實際試過這個做法，效果還挺不錯的。這個方程式就像是一種正則化（regularization）：因為我們只去最佳化裡面的少數幾個數字，模型就不容易對資料 overfit。

我也不認為程式碼能涵蓋所有事情。對於慢速、準靜態（quasi-static）的操作任務，我覺得我們可能根本不需要神經網路。但不管我們寫再多程式碼，都不可能涵蓋真實世界裡的每一種狀況。我的指導教授也指出，一旦任務困難或不可預測到需要某種程度的推理（reasoning）時，光靠寫程式碼可能就不夠了。我猜下一步，大家就會開始對這個典範做壓力測試，看看它的極限到底在哪裡。

## 接下來的 3 個月

就我個人來說，我覺得 heuristic learning 可能會是 AI 社群下一個大方向。我們不再被 GPU 算力資源或資料量卡住（雖然還是得跟三大廠（Big 3）買 coding agent 的 API token，但我覺得這比租 H100 划算多了），所以我相信這會是接下來 3 個月的機會（甚至可能更久一點，不過我覺得 3 個月後就會出現超出我們想像的東西了，哈哈）。之後我會試著在另一篇文章裡分享我自己的成果。

## 退一步來看

Coding agent 和 heuristic learning 已經強大到，我們幾乎瞬間就能解決一個問題。過去，我們需要收集很多資料來訓練一個神經網路。但有了 heuristic learning，對許多任務來說，我們不再需要大量資料，甚至連資料清理都不需要；agent 夠聰明，可以把這些工作全部包辦。

所以我覺得人類能做出的主要貢獻，是提出正確且重要的問題、整理 agent 的結果，並寫出一篇有洞見、能啟發別人的論文。我猜這就是 agent 在接下來 12 個月內取代不了的事。

## 致謝

感謝我的指導教授 Yu-Lun Liu 和我在 Google 的團隊夥伴 CK Hsieh，謝謝你們深入的討論！也感謝陳璽安（Hsi-An Chen）幫我審閱這篇文章，並給了我一些建議。

## AI 使用說明

{{< details summary="Claude 協助編輯這篇文章，也寫了其中幾段；中文版由 Gemini 4 Neon 翻譯。" >}}
這篇文章的初稿是我自己寫的。之後 Claude 給了我一些修改建議，也把幾個我之前提過、但初稿漏掉的想法寫成段落，我採用了：當初為什麼需要神經網路、捷徑的論點（Clever Hans 這個例子是 Claude 想到的）、災難性遺忘，還有〈神經網路依然勝出的地方〉的最後兩段。它也修正了幾個事實，補上一些數字、註腳、參考文獻和小標，提議了標題，找來我選的首圖，並畫了其中兩張圖。後來我又加上 Michael Black 那則貼文的觀點、談「沒必要完全禁用神經網路」的註腳，還有〈退一步來看〉這一節；X 貼文是 Claude 找到的，這幾處也是它照我的筆記寫的。

中文版由 Gemini 4 Neon 翻譯，再由 Claude 對照英文檢查。這一段也是 Claude 起草的，中英文都是。
{{< /details >}}
