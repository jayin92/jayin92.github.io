---
title: "(One of) the Things Worth Studying in the Era of Infinite Tokens"
date: 2026-12-27T01:45:00+08:00
description: Why I want to spend my PhD studying Umwelt
tags:
  - Research
  - AI
  - Robotics
  - PhD
  - Perspective
teaser: /image/infinite-tokens/unicorn-purifies-water.jpg
teaserCaption: "One stream, many Umwelten."
teaserCredit: "*The Unicorn Purifies Water* (1495–1505), [The Met](https://www.metmuseum.org/art/collection/search/467638)"
teaserFocus: whole
cover: /image/infinite-tokens/unicorn-cover.jpg
draft: false
---

Two weeks ago, I went to the Taipei Music Center to enjoy the K21 concert, hosted by Kao Inc.{{< footnote >}}[K21](https://www.tmc.taipei/tw/blog/show/K21) was the 21st anniversary concert of the Taiwanese hip-hop label KAO!INC. (顏社), on December 12 and 13, 2026.{{< /footnote >}} The concert brought together all Kao Inc. artists, whether they had already left the brand or were new to it. I was very impressed by the performance; it brought back all my childhood memories and reminded me of the first time I listened to their songs. I don’t think a powerful VLM can feel what I feel, because I have senses and memories that a VLM does not. I want to study an intelligence that has a superior *Umwelt* compared with other creatures—yet right now, most of AI is sprinting in a very different direction.

{{<figure src="/image/infinite-tokens/k21-concert.jpg" alt="The K21 stage in red and purple light, performers in white spread across it, the crowd in front" caption="K21 at the Taipei Music Center.">}}

With advances in VLMs, we are starting to see capabilities in 3D reconstruction, computer use, and even robot control. Rumor has it that those models have little data in those applications, yet they are still emerging with those insane abilities. Recently, the announcement of Skydive{{< footnote >}}[Skydive](https://openai.com/index/meet-skydive/) is OpenAI’s voice-driven computer use, announced on December 14, 2026. OpenAI’s own numbers are about speed on a computer. The robot demos came from other teams who let it click through their robots’ control panels.{{< /footnote >}} pushed the frontier even further: to me, its low latency, instruction following, and long-context understanding already feel ahead of many foundation models specially trained for robotics tasks.

To me, most of the problems I considered important before can be solved by big VLMs using an agentic approach that iteratively refines results to get closer to the final goal. Those problems were considered “hard” in the past because reaching the goal could require a lot of engineering effort. However, someone with infinite tokens can always use their agents to compose components to reach the goal autonomously. Therefore, problems that match the characteristics below should be or will be solved by agents autonomously:

1. Has a concrete and fair goal, for example:
   - (Academic) Improve some metrics that the community has widely accepted
   - (Personal) Fulfill someone’s enjoyment
2. Can be verified very easily in a simulation environment. For example:
   - Math: can be verified instantly with Lean{{< footnote >}}[Lean](https://lean-lang.org/) is a programming language and proof assistant. Once a proof is written in it, a computer can check every step.{{< /footnote >}}
   - Coding: Good code means code that can pass end-to-end or unit tests, or have a deliverable that fulfills someone’s requirements
3. Related data can be easily collected or labeled. For example:
   - The training data for VLMs can be largely collected from the internet.
   - A robot’s manipulation data is harder, but not that hard, as more and more companies earn money by collecting manipulation data with human teleoperators.

Someone may argue that humans should learn something (e.g., inspiring results) when agents keep pushing the results. Though it is true, the problems that match the above characteristics have two issues:

1. They will be solved by foundation model providers. Take Google: I think it’s fair to say that Google has infinite tokens, and based on the above reasoning, they should be able to solve those problems if they want to (so those problems all become low-hanging fruit for big tech). Then what is the benefit of academia? Maybe Google doesn’t want to do a specific task. They may not want to solve it because it doesn't interest them. I don’t want to disparage these questions. There must be reasons everyone studies a question; if it really interests you, then sure, you can study it and try to solve it. But we have to take the risk that, one morning when you wake up, Big Tech has completely solved these questions with methods you cannot understand or by using huge amounts of resources (data, tokens, infrastructure).
2. There is a rule: once a problem has a benchmark, it's dead (Goodhart’s Law: “when a measure becomes a target, it ceases to be a good measure”{{< footnote >}}The law is named after the economist Charles Goodhart, who wrote about it in 1975. This wording is by the anthropologist Marilyn Strathern, in “‘Improving ratings’: audit in the British University system”, *European Review* 5(3), 1997.{{< /footnote >}}). These kinds of problems are less motivating for me. I want to work on open problems where we haven’t even settled on how to define or evaluate them yet.

The problems I want to study in my PhD are about *Umwelt*. This concept was introduced by the biologist Jakob von Uexküll.{{< footnote >}}Jakob von Uexküll, *A Foray into the Worlds of Animals and Humans* (1934), translated by Joseph D. O’Neil, University of Minnesota Press, 2010. The tick opens the book.{{< /footnote >}} Umwelt is how every creature senses the world. Every animal or creature has a different kind of Umwelt. There is a kind of bug (the tick) that stays on a tree for 10 to 20 years, only waiting for an animal that emits a chemical (butyric acid); once it senses the chemical, that bug will drop from the tree, find a warmer location on that animal, drink its blood, lay its eggs, and die.{{< footnote >}}Uexküll writes that ticks were kept alive for 18 years without food at the Zoological Institute in Rostock. In the wild, the common tick usually lives two to three years. In his full story it also uses two more simple senses: the light on its skin tells it which way to climb, and touch helps it find a spot without hair.{{< /footnote >}} For this kind of bug, its Umwelt is only that chemical and the temperature. Day and night, sounds, rain, earthquakes, etc. do not matter to it. This concept also introduces another idea: a sense matters only if it affects your future action. To the bug, sounds don’t matter because they will not affect any of its actions.

{{<figure src="/image/infinite-tokens/tick.jpg" alt="A tick on a green plant, its legs reaching out" caption="A tick (*Ixodes ricinus*) on a plant." credit="Photo: [Arsen Vorobei](https://www.inaturalist.org/photos/73274534), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)">}}

So what is the problem I really want to study? **I want to use robots as a platform, install different sensors on them, and make them explore the world freely to study their Umwelt (I will also use “unified belief” in some cases) with different sensor sets.**

> [!NOTE] What I mean by self-onboarding
> **Self-onboarding** is the ability of a robot to understand a new sensor’s readings through actions it designs itself. By “understand”, I mean that the robot can predict the sensor’s reading given its own action, even for actions it hasn’t tried.
>
> This definition has some edge cases; for example, some signals change not because of the robot’s own actions, but because the environment changed.

This problem is very interesting:

1. A large amount of data is not available online. Data from brand-new sensors (and also action-paired data) do not exist anywhere in the world. Those data must be collected actively. I believe sensing data makes sense only when robots actively collect it.
2. After installing a new sensor, how does the robot change its actions?
3. Can we investigate the unified belief under different sets of sensors? Blind people don’t have vision, yet they still have their Umwelt, though it must be different from that of sighted people. Studying a real human is hard, but studying a robot is possible.
4. Sensing is cool to me; it is mysterious how a dog feels the world, compared with humans, as dogs have a way better sense of smell than we do. Suppose we can equip robots with different kinds of sensors, and make the robots self-onboard. Then maybe we can get a glimpse of what the world feels like through a sense we don’t have. Another thing I want to point out is what the author (Jan Koenderink) described in the book *Sentience*:{{< footnote >}}Jan Koenderink, *Sentience*, De Clootcrans Press, 2019.{{< /footnote >}} we only learn a signal when our prediction doesn't match the real sensor readings.

{{<figure src="/image/infinite-tokens/bidens-uv.jpg" alt="The same flower twice: all yellow in visible light, pale with a dark center in ultraviolet" caption="The same flower in our Umwelt (left) and in the ultraviolet that bees can see (right)." credit="Photo: [Schulte et al., 2019](https://doi.org/10.3762/bjnano.10.45), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), cropped">}}

I believe this is a long-standing problem; it was hard to study before because we didn’t have a good platform to collect sensing data. But now, as VLM agents and robot control policies (like VLA, WAM, Ora-like models{{< footnote >}}VLA (vision-language-action) models go from what the robot sees and is told straight to an action. WAMs (world action models) also predict how the world will change. [Ora](https://ora-omni.github.io/), from Amazon FAR, writes its reasoning and its actions in one stream of tokens.{{< /footnote >}}) improve, robots can collect data for self-onboarding and perform meaningful actions.

Someone may argue: why don’t we simply collect a large multimodal dataset across many sensors and train a big transformer on all of it—much like how current VLMs (with video and audio) are trained? Then, to study Umwelten, we could just leave certain modalities out during training and inspect what the model learns. However, for non-human sensors like whiskers, radar, or ultrasound, there is almost no data on the internet. Even for senses like smell or touch, simply hiring human teleoperators doesn't work: humans either lack these senses altogether or cannot directly feel what the robot's sensors experience during teleoperation, so their demonstrated actions never react to those signals. Instead, robots must actively perform actions and collect their own perception-action pairs, using the robot itself as the data-collection platform.

To anyone who is still not convinced: I think this direction will ultimately lead us to an intelligence that comes closer to human experience. From an input perspective, what separates humans from VLMs is that we have far richer sensing abilities. By studying self-onboarding and multimodal learning, we might build an intelligence that approaches—or even surpasses—how humans experience the world. By combining information from all kinds of sensors in the real world, it could form a sharper estimate of the world state and a richer *Umwelt* (in *Sentience*, Jan Koenderink disagrees with this—he argues there is no “God’s Eye” view and no observer-independent world state{{< footnote >}}He also makes this point in a short editorial, “The all seeing eye?”, [*Perception* 43, 2014](https://doi.org/10.1068/p4301ed).{{< /footnote >}}). Still, I believe Umwelten come in different levels. Humans have a richer Umwelt than the tick I described earlier because we can make sense of far more signals: we can feel nuanced emotions at a concert, be moved by a dance, and enjoy good food. I believe humans are special precisely because we have so many senses, and I want to study them by using robots as a platform—and potentially designing new sensors that capture all kinds of information about the world.

In conclusion, this is what I genuinely want to spend my PhD studying. If we can build intelligence that senses and feels the world more richly—not just through internet text and pixels, but through active physical experience—I believe new capabilities will emerge, and robots will begin taking actions we never could have anticipated.

Some questions I still don’t know the answer to:

1. Both Jan Koenderink and von Uexküll argue that no Umwelt is inherently superior to another.{{< footnote >}}Uexküll puts it this way: “all animal subjects, from the simplest to the most complex, are inserted into their environments to the same degree of perfection” (*A Foray*, p. 50).{{< /footnote >}} However, I think this depends on the range of goals an intelligence wants to achieve. A tick's Umwelt is completely sufficient if its only goal is to survive and reproduce, yet it makes drawing a picture, cooking, or creating music and art impossible. In that sense, some Umwelten are strictly richer and more capable than others. For example, an agent that combines human vision with a dog's sense of smell would have a richer Umwelt than either alone—once those senses are onboarded, it could immediately perceive hidden cues and succeed at a wider range of actions without invasive trial and error.
