---
title: "About the Sierpinski Triangle"
description: "In the last post, we learned that the Barnsley fern and the Sierpinski triangle are both fractals. This post is about the Sierpinski triangle."
date: 2018-05-10
keywords: "math, computer science, Sierpinski triangle, fractal, Python"
tags: ["Math", "Python", "Fractal"]
aiTranslated: true
draft: false
---

## Introduction
In [the last post](/en/posts/barnsley-fern/), we learned that the Barnsley fern and the Sierpinski triangle, which this post is about, are both fractals.

As usual (XD), let's quote Wikipedia again:

> The Sierpinski triangle is a fractal described by the Polish mathematician Sierpinski in 1915. It is an example of a self-similar set. *From Wikipedia (translated from the Chinese page)*

Wikipedia calls the drawing method in this post the Chaos Game, which means that it's a random method.

It goes like this:
1. Draw any triangle (the original Sierpinski triangle is an equilateral one)
2. Pick any point P inside the triangle
3. Randomly pick one of the three vertices
4. Draw the midpoint of P and that vertex
5. Use that midpoint as the new P
6. Go back to 3.

Here is the result:

{{<figure src="/image/Sierpinskitriangle.png">}}

You can clearly see that the whole picture is made of dots.

## The code
The code this time is so simple that I can just paste all of it here:

```python
# import package
import turtle
import random
import math
random.seed()
# the three vertices of the triangle
pointa = (0,400)
pointb = (-650,-300)
pointc = (650,-300)
point = [pointa, pointb, pointc]
# the first point (a random one works too, it doesn't affect the triangle at all)
firstpoint = (-200,250)

# draw a dot (takes a tuple)
def drawdot(point, color='black'):
	turtle.penup()
	turtle.goto(point[0],point[1])
	turtle.pendown()
	turtle.dot(2, color)
# take two points (tuples) and return their midpoint (tuple)
def gohalf(point1,point2):
	point = ((point1[0] + point2[0]) / 2, ((point1[1] + point2[1]) / 2))
	return point
# turtle package init
turtle.speed(0)
turtle.delay(0)
turtle.hideturtle()
# start drawing
drawdot(pointa)
drawdot(pointb)
drawdot(pointc)
drawdot(firstpoint, 'green')
# start tracing from the first point
tracepoint = firstpoint
i = 1
# infinite loop
while True:
	print(i)
	# randomly pick one vertex from point (list)
	random_point = random.choice(point)
	# compute the midpoint
	gopoint = gohalf(tracepoint, random_point)
	# draw it
	drawdot(gopoint)
	# the new midpoint becomes the point we trace
	tracepoint = gopoint
	i += 1
turtle.exitonclick()
```
## References
https://zh.wikipedia.org/wiki/謝爾賓斯基三角形 (in Chinese)

https://www.youtube.com/watch?v=kfXl5fsVBVY (with Chinese translation)

https://www.youtube.com/watch?v=kbKtFN71Lfs (original)

## Source code
https://github.com/jayin92/Sierpinski-triangle
