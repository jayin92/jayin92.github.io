---
title: "Can heuristic learning help us escape the bitter lesson?"
date: 2027-01-01T20:50:00+08:00
description: My thoughts on letting a coding agent write the policy instead of training one
tags:
  - Research
  - AI
  - Robotics
  - Thoughts
teaser: /image/heuristic-learning/peacock-hand-washing-device.jpg
teaserCaption: "A policy written by hand, in 1315."
teaserCredit: "*Peacock-shaped Hand Washing Device*, from al-Jazari’s *Book of Knowledge of Ingenious Mechanical Devices* (1315 copy), [The Cleveland Museum of Art](https://www.clevelandart.org/art/1945.383.a)"
teaserFocus: whole
cover: /image/heuristic-learning/peacock-cover.jpg
cite: true
draft: false
---

First of all, I am a huge believer in the bitter lesson{{< cite "sutton2019bitter" >}}, and I think most AI researchers should accept it now, too. However, the bitter lesson makes us kind of sad; it is true from different perspectives, from NLP, computer vision{{< footnote >}}Vincent Sitzmann makes this case in [“The flavor of the bitter lesson for computer vision”](https://www.vincentsitzmann.com/blog/bitter_lesson_of_cv): tasks like 3D reconstruction were intermediate problems we picked because we could solve them, and he expects models that go directly from perception to action to replace them.{{< /footnote >}}, and even robotics now. Since VGGT{{< cite "wang2025vggt" >}} was published, I have started to believe that, for tasks that have abundant data, training an NN (or more specifically, a transformer) is the way to go. To me, this is a very sad situation for academic researchers, because this paradigm tells us that we shouldn’t develop very brilliant algorithms or tricks (in general, we can call them useful “human inductive bias”), under the assumption of the bitter lesson: methods that can scale will eventually outperform those that don’t scale, even if the latter are really well-designed. This leads to the conclusion that if academia focuses on tasks that already have lots of data, we won’t beat big companies or startups with the resources to collect all that data and train a big model on it.

In my last post, [“What is worth studying in the era of infinite tokens?”](/en/posts/infinite-tokens/), I also pointed this out, and I believe that to escape the curse of the bitter lesson, we should focus on tasks where collecting data is difficult. However, I think a recent trending post might help us get one step closer to escaping the curse.

## Writing code instead of training

Recently, a blog post by Jiayi Weng went viral on X. In “Beating Neural Nets with Code”{{< cite "weng2026beating_neural_networks_with_code" >}}, Jiayi pushes an idea called “heuristic learning.” Instead of training an NN, he lets a capable coding agent (6.3 Astra) directly observe ImageNet data and write code that outperforms the original AlexNet{{< cite "krizhevsky2012imagenet" >}} on ImageNet classification (66.0% top-1 accuracy against 56.5%), without using an NN or gradient descent. Another example in his blog post is directly writing code to play Atari games. Compared with Agent57{{< cite "badia2020agent57" >}}, a strong deep RL agent, the code wins 19 games, ties 1, and loses 37{{< footnote >}}These are mean scores over 57 games. The two don’t play under exactly the same settings (for example, how each game starts), so this is not a strict comparison.{{< /footnote >}}. So it doesn’t beat deep RL overall, but for some games, code alone is already enough.

{{<figure src="/image/heuristic-learning/two-loops.png" alt="Two loops side by side. Training a network: run the network, measure the error, nudge every weight. Heuristic learning: run the program, read what went wrong, an agent edits the code." caption="Training nudges every weight. In heuristic learning, an agent reads what went wrong and edits the code.">}}

So why did we need NNs in the first place? To me, an NN is a good way to extract the rules and relationships hidden in a huge amount of data, because humans can’t go through all of that data and find the patterns by ourselves. But if a coding agent can do this for us, writing those patterns down as code isn’t necessarily worse than training an NN. I think this is also why heuristic learning is happening now: some of this was already possible in the past, but it required way too much engineering effort. Now the agent can write the code, run it, and fix it by itself.

Michael Black made a similar point in [an X post](https://x.com/Michael_J_Black/status/2118585264918368370) last November. He finds himself sometimes turning back to classical methods: when writing code was slow and error-prone, training everything made sense, but now a frontier model can write and test a solution quickly, and this can be faster than collecting data and training a model. In other words, as coding agents become more and more capable, maybe the old engineering tricks that were hard for humans to implement will become easy. I think this is exactly the idea of heuristic learning.

{{< x user="Michael_J_Black" id="2118585264918368370" >}}

The same idea appears in the paper “Pixel Code Policy”{{< cite "jiang2026pixelcode" >}}. For each robotics task, the authors give the same coding agent and the same prompt 50 demonstrations, and ask it to write code that directly controls the robot arms from camera images. On 15 real-world tasks, the code succeeds 84.7% of the time on average, against 41.7% for π0.5{{< cite "black2025pi05" >}}. I think the story of this paper holds up, because the code the agent wrote can run on a pure CPU, and it is fast enough: under 19 ms per call, while the robots run at 15 Hz. With this approach, we can eliminate the need for a local GPU; we just need a very complicated but robust policy to drive the robots to complete tasks.

{{<figure src="/image/heuristic-learning/pixel-code-policy.png" alt="50 demonstrations and a task-agnostic prompt go into a frontier VLM, and a file called policy.py with 516 lines comes out" caption="Pixel Code Policy: 50 demonstrations and one prompt go in, `policy.py` comes out." credit="Hanxiao Jiang et al., [project repository](https://github.com/Jianghanxiao/PixelCodePolicy), MIT License">}}

## Isn’t this just overfitting?

After reading these posts and Pixel Code Policy, and from some of my own recent experiments, I believe that heuristic learning is very, very useful, way more useful than some researchers think now. Someone may argue that heuristic learning lacks generalizability, as the same piece of code may fail in different lighting conditions. However, if you have ever played with π0.5 on LIBERO{{< cite "liu2023libero" >}}, you will notice it is not very robust, either. It basically overfits on the images and has very poor instruction following; if you ask it to grasp another object on the desk, it still grasps the same object it grasped in the training data. LIBERO-PRO{{< cite "zhou2025liberopro" >}}, which changes the objects, positions, and instructions in LIBERO, reports the same kind of memorization in VLAs: models that score above 90% can drop to 0%.

And because a VLA is an NN, it’s really hard to audit it and find the root cause of a failure. But for code-as-policy or heuristic learning, this is another story. Take the lighting example: the coding agent can first diagnose the failure and find the root cause. It can directly read the code and find a more robust way to detect or segment the objects under different lighting conditions. Pixel Code Policy tried exactly this: in a dark room with a moving light, the agent rewrote the visual part of its program from just one new demonstration{{< footnote >}}The authors show this on video; the paper doesn’t report a success rate for it.{{< /footnote >}}.

I know this topic is quite controversial: people who believe in it really believe in it, and people who don’t will say, “Isn’t this just overfitting?” It’s a fair question, but I think there is one important difference. If there is a shortcut in the data, an NN has no reason not to learn it, and we may never notice. It’s like Clever Hans{{< cite "pfungst1911cleverhans" >}}, the horse that seemed to do arithmetic but was actually reading the body language of the person asking the question. An agent, on the other hand, can find the shortcut while it is looking at the data, and then avoid using it. Even if it misses the shortcut, the code is still much easier to audit. I haven’t fully verified this yet, so take it as my personal opinion.

{{<figure src="/image/heuristic-learning/clever-hans.png" alt="Black-and-white photograph of a bearded man in a long coat beside a horse, with boards of numbers and letters leaning on a brick wall" caption="Clever Hans and his owner, Wilhelm von Osten." credit="From Pfungst’s book (1911), via [Project Gutenberg](https://www.gutenberg.org/ebooks/33936)">}}

## The code is the policy

Furthermore, because humans already have lots of experience tuning parameters by hand from the pre-deep-learning era, agents can also learn to adjust them. I think the most appealing part of heuristic learning is that we can use whatever inductive bias we want (please don’t be afraid of inductive bias; I found it very useful when data is scarce) and combine the code we previously wrote with new code for a new task. So, if we keep pushing this idea and write more and more code for robotics tasks, I believe the one-shot success rate and generalizability will get higher. And the code is very easy to audit, and agents can directly read it; we no longer need a team that explains the weights of an NN; the code itself is the policy.

Jiayi also mentions that this could avoid catastrophic forgetting. To me, this makes a lot of sense: an NN is a black box, so when we want to improve a policy, it’s hard to know which weights we should touch. With code, we know exactly which part we changed, so maintaining a policy becomes maintaining a software stack. In the end, a general policy might just be a very large codebase.

## Where it should shine

Someone may also argue that the code an agent writes for ImageNet isn’t as efficient as SOTA NN methods; I agree. I think heuristic learning is not quite suitable for this task, because images are very high-dimensional data with lots of redundant information that is not useful for classification, and ImageNet provides enough data that training an NN is cost-effective here. Therefore, I think ImageNet is not a very good test for heuristic learning; in-hand rotation is much better. I guess Jiayi selected ImageNet because it is the most well-known task in the AI community and can easily capture people’s attention, and the fact is: he is correct. But again, I think heuristic learning should shine in tasks where data is hard to collect or that require active exploration, and there are many such tasks in robotics. From what I’ve observed, agents are good not only at writing heuristics that uncover hidden information in raw data, but also at finding informative actions.

Now, Jiayi is encouraging researchers to use heuristic learning (without any NN) to achieve better results than older methods{{< footnote >}}In [a newer post](https://x.com/Trinkle23897/status/2138731170716414161) (in Chinese), he takes the challenge to real robots: any trick is allowed, except an NN. I don’t think it’s necessary to completely ban NNs in real-world cases, because the agent can also decide to train one if it’s needed and effective. But for fun, it’s fine.{{< /footnote >}}. In the post below (in Chinese), he says that five recent “solved JEPA” robot demos can also be done this way, with about 5 KB of code and no demo data, and invites everyone to join.

{{< x user="Trinkle23897" id="2137792253796175998" >}}

We’ve also seen some exciting demos, like [an in-hand rotation policy in 103 bytes](https://github.com/DavidLXu/revo3-heuristic-learning) (in simulation), and another paper called “Coding Agents Are State-of-the-Art Computer Vision Models”{{< cite "luo2026codevision" >}}, where the authors ask a coding agent to solve nine vision tasks by writing code. Without training or calling any other model, it beats the specialist CV models on five of them, including point tracking and metric depth.

## Where NNs still win

Don’t get me wrong: I am not saying NNs are a bad thing, or that we shouldn’t use them at all (I believe Jiayi doesn’t think this way, either). But when data is scarce, the inductive bias introduced by heuristic learning can offer much better generalizability and performance than overfitting an NN. And if we already have a large amount of in-the-wild data that basically covers the entire distribution, training an NN can help us find hidden information and relationships that heuristics can’t enumerate.

{{<figure src="/image/heuristic-learning/data-and-code.png" alt="A sketch of two curves against the amount of data: code an agent wrote is better with little data, a neural network is better with a lot of data" caption="How I think about it: with little data, write the program; with a lot of data, train the network.">}}

There is also a middle ground: a fixed equation with a few trainable parameters. I actually tried this, and it works quite well. The equation acts like a regularization: because we only optimize a few numbers inside it, the model can’t easily overfit on the data.

I also don’t think code can cover everything. For slow, quasi-static manipulation tasks, I think we may not need an NN at all. But no matter how much code we write, it can’t cover every situation in the real world. My advisor also pointed out that once a task is hard or unpredictable enough to require some reasoning, writing code may not be enough. I guess the next step is that people will start to stress-test this paradigm and see where its limit is.

## The next 3 months

Personally, I think heuristic learning might be the next big direction in the AI community. We are no longer bottlenecked by GPU computing resources or data (though we still need to buy coding agents’ API tokens from the Big 3, but this is more cost-efficient than renting H100s imo), so I believe this is the opportunity for the next 3 months (or even a bit longer, but I think 3 months later we will have something that is out of our imagination lol). I will try to share my own results in a later post.

## Taking a step back

Coding agents and heuristic learning have become so powerful that we can solve a problem nearly instantly. In the past, we needed to collect lots of data to train an NN. But with heuristic learning, for many tasks, we no longer need a large amount of data, or even data cleaning; the agent is smart enough to do all of these tasks.

So I think the main contribution humans can make is to ask the right and important questions, organize the agents’ results, and write an insightful paper that inspires others. My guess is that this is the thing agents can’t replace in the next 12 months.

## Acknowledgement

Thanks to my advisor Yu-Lun Liu and my teammate at Google, CK Hsieh, for the thoughtful discussions! Thanks also to Hsi-An Chen (陳璽安) for reviewing this post and giving me some advice.

## AI use disclosure

{{< details summary="Claude helped edit this post and wrote a few of its passages. Gemini 4 Neon translated the Chinese version." >}}
I wrote the first draft of this post by myself. After that, Claude gave me feedback and wrote several passages based on points I had already made but missed in the draft, and I accepted them: why we needed NNs in the first place, the shortcut argument (the Clever Hans example is Claude’s idea), catastrophic forgetting, and the last two paragraphs of “Where NNs still win.” It also corrected a few facts, added some numbers, the footnotes, the references, and the section headings, suggested the title, found the teaser picture I picked, and drew two of the figures. Later, I added the point about Michael Black’s post, the footnote about not banning NNs, and the section “Taking a step back”; Claude found the X posts and wrote these parts from my notes.

The Chinese version was translated by Gemini 4 Neon, and Claude checked it against the English. This section was also drafted by Claude, in both languages.
{{< /details >}}
