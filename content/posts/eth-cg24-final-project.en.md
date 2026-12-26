---
title: "In Between: Building a Physically-Based Renderer from Scratch in ETH's Computer Graphics Course"
date: 2026-07-19T12:00:00+08:00
description: The physically-based renderer I made during my exchange at ETH Zürich
tags:
  - ETH
  - Computer Graphics
  - Rendering
  - Exchange
outline: true
tldr: When I took Computer Graphics at ETH, I built a physically-based renderer on top of the course's Nori 2 framework. It supports heterogeneous participating media rendering, equiangular sampling, an environment map emitter, and more. We used it to render our final image, with the theme "In Between".
aiTranslated: true
draft: false
---

In this blog post, I mainly want to talk about the physically-based renderer I made in the Computer Graphics course during [my exchange at ETH Zürich](/en/posts/eth/).

Computer Graphics is a really well planned course. In one semester, you start from [Nori 2](https://graphics.ethz.ch/teaching/cg24/nori.php), an educational ray tracing framework from the course, and build a complete physically-based renderer in C++ step by step, through four individual assignments and a final project. The final project is the big thing of the course. You not only have to add your own features to the renderer, but also use it to render an image for the rendering competition, based on the theme of that year!

I did this project together with 王瑋, who I met there. From splitting up the features and modeling the scene to staying up late tuning parameters and rendering, both of us worked hard on it. Special thanks to 王瑋.

## Final image: In Between

The theme of the competition that year was "In Between". I had just been to Iceland with friends for two weeks, and we visited a waterfall called [Seljalandsfoss](https://en.wikipedia.org/wiki/Seljalandsfoss). I felt that looking out from the cave behind the waterfall really fits the theme "In Between". Our idea was to capture the moment of going from the known to the unknown. The scene goes from a cave to a plain, and the waterfall is like a natural curtain that puts the viewer at the key moment of an adventure. The light at dawn stands for both darkness and light, and the mist makes a smooth transition between the two worlds. I also wanted to implement heterogeneous participating media, and a waterfall was just perfect for testing it. (Although in the end, I'm most happy with the cloud in the top left corner XD. That's not an environment map, it's really rendered hehe.)

{{<figure src="/image/eth-cg24-final-project/final.webp" title="Final render: In Between">}}

## What we implemented

For the final project, you pick what to implement from a list of features. Each feature needs a write-up and a validation (for example, comparing it with what Mitsuba renders). This is how we split the work:

**I mainly did** these:

- Directional Light: a light source with parallel rays
- Henyey-Greenstein Phase Function: an anisotropic phase function
- Windowed Sinc Filter: an extra image reconstruction filter
- Scene modeling: modeling the meshes of the final scene
- Heterogeneous Participating Media: volume rendering of clouds and fog
- Equiangular Sampling: equiangular sampling for single scattering
- Environment Map Emitter: an environment map as a light source

I think the hardest one was Heterogeneous Participating Media. I remember reading three or four papers and tutorials online to get it to work. The coding agents at that time were not strong enough to do this kind of task QQ. I guess they definitely can now, but writing it by hand was still really rewarding, and I learned a lot!

## Full report and slides

The full final report has the implementation details and validation of every feature (with interactive before/after sliders that you can drag to compare). If you are interested, you can read it here:

[**Computer Graphics Final Project Report**](/eth-cg24/project/)

These are the slides we used at the rendering competition. They have the key points and renders of each feature:

[**Rendering Competition Presentation Slides (PDF)**](/eth-cg24/rendering-competition-slides.pdf)

Unfortunately, ETH doesn't allow us to make the source code of the project public, so I can't share it, but the report itself can be public. If you are interested in the course or in applying for an exchange, you can also read my posts about [applying for the exchange](/en/posts/nycu-cs-eth-exchange/) and [my exchange](/en/posts/eth/).
