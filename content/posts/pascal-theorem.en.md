---
title: "Proving Pascal's Rule"
description: "What Pascal's triangle is, and two ways to prove Pascal's rule"
date: 2018-05-05
keywords: "math, proof, combinatorics, Pascal's triangle, Pascal's rule, Pascal's identity"
tags: ["Math", "Proof", "Combinatorics"]
katex: true
aiTranslated: true
draft: false
---

## Introduction
Everyone knows that Pascal's rule is a very useful formula in combinatorics. And since it's called Pascal's rule, you can guess that it has something to do with Pascal's triangle.

Pascal's triangle can actually also be written like this:
{{<figure src="/image/Pascaltrianglewithc.png" title="Pascal's triangle <written with combinations>">}}


Everyone also knows that Pascal's triangle has this property:

{{<figure src="/image/Pascaltrianglepro.png" title="The property of Pascal's triangle">}}

So we can use Pascal's triangle to get this equation:


$$\begin{equation}C_{k}^{n+1} = C_{k-1}^{n}+C_{k}^{n}\end{equation}$$
For example:

$$C_{5}^{10} = C_{4}^{9}+C_{5}^{9}$$

You can find this example in the triangle written with combinations above.

## Proof starting from the result

The definition of a combination:
$$C_{k}^{n} = \frac{n!}{k!(n-k)!}$$

So (1) can be rewritten as:

$$\begin{equation}\frac{(n+1)!}{k!(n-k+1)!}=\frac{n!}{(k-1)!(n-k+1)!}+\frac{n!}{k!(n-k)!}\end{equation}$$

Let's start:


$$\frac{(n+1)!}{k!(n-k+1)!}=\frac{n!}{(k-1)!(n-k+1)!}+\frac{n!}{k!(n-k)!}$$
$$(n+1)!=\frac{n!k!}{(k-1)!}+\frac{n!(n-k+1)!}{(n-k)!}$$
$$\frac{(n+1)!}{n!}=\frac{k!}{(k-1)!}+\frac{(n-k+1)!}{(n-k)!}$$
$$n+1=\frac{k!}{(k-1)!}+\frac{(n-k+1)!}{(n-k)!}$$
$$n+1=k+\frac{(n-k)!(n-k+1)}{(n-k)!}$$
$$n+1=k+(n-k+1)$$
$$n+1=n+1$$


Both sides are equal, so Pascal's rule holds.

But I don't think this proof is precise enough. I first assumed that Pascal's rule is true and then proved that it is. A correct proof should start from the very beginning.

## Deriving Pascal's rule from the beginning
I think this proof takes a bit of a detour. I hope there is a better one.

$$\text{RHS}=C_{k-1}^{n}+C_{k}^{n}$$
$$=\frac{n!}{(k-1)!(n-k+1)!}+\frac{n!}{k!(n-k)!}$$
$$=\frac{n!}{\frac{k!}{k}(n-k)!(n-k+1)}+\frac{n!}{k!(n-k)!}$$
$$=\frac{n!k}{k!(n-k)!(n-k+1)}+\frac{n!}{k!(n-k)!}$$
$$=\frac{n!}{k!(n-k)!}(\frac{k}{n-k+1}+1)$$
$$=\frac{n!}{k!(n-k)!}(\frac{k+(n-k+1)}{n-k+1})$$
$$=\frac{n!}{k!(n-k)!}(\frac{n+1}{n-k+1})$$
$$=\frac{n!(n+1)}{k!(n-k)!(n-k+1)}$$
$$=\frac{(n+1)!}{k!((n+1)-k)!}$$
$$=C_{k}^{n+1}$$
