---
title: "About the Barnsley Fern"
description: "What the Barnsley fern is, and how to draw it with the Chaos Game in Python"
date: 2018-05-07
keywords: "Python, fractal, math"
tags: ["Math", "Python", "Fractal"]
katex: true
aiTranslated: true
draft: false
---

## Before we start

{{<figure src="https://upload.wikimedia.org/wikipedia/commons/7/76/Barnsley_fern_plotted_with_VisSim.PNG" title="Barnsley Fern">}}


Here is how Wikipedia describes the Barnsley fern:

> The Barnsley fern is a fractal named after the British mathematician Michael Barnsley who first described it in his book Fractals Everywhere. *From Wikipedia*


So what is a fractal?
Let's quote Wikipedia again, this time the Chinese one:
> A fractal is usually defined as "a rough or fragmented geometric shape that can be split into parts, each of which is (at least approximately) a reduced-size copy of the whole", which means that it is self-similar. *From Wikipedia (translated)*

Some famous fractals are the **Koch snowflake** and the **Sierpinski triangle**. I have [another post about the Sierpinski triangle](/en/posts/sierpinski-triangle/).

{{<figure src="https://upload.wikimedia.org/wikipedia/commons/f/fd/Von_Koch_curve.gif" title="Koch snowflake">}}


{{<figure src="https://upload.wikimedia.org/wikipedia/commons/thumb/7/74/Animated_construction_of_Sierpinski_Triangle.gif/300px-Animated_construction_of_Sierpinski_Triangle.gif" title="Sierpinski triangle">}}

It's easy to see that no matter how much you zoom in on a fractal, it looks exactly the same as the original. This is what self-similar means.

But we won't go too deep into fractals today, because I don't really understand them either 😭

## About the Barnsley fern
How the Barnsley fern is drawn is actually decided by this set of equations (transformation functions?):

![](/image/eq2.png)


Here $P()$ is the probability that each equation is picked.

$f_1$ mainly draws the stem of the Barnsley fern

 $f_2$ draws the small leaflets

 $f_3$ draws the leaves on the left
  
 $f_4$ draws the leaves on the right

## Drawing the Barnsley fern with Python's built-in Turtle library
In computer science, we can draw the Barnsley fern by iteration (recursion):

![](/image/eq1.png)


So we can write the four equations above in Python (the functions take and return tuples):
```python
def f1(point): # 1%
	x = point[0]
	y = point[1]
	x1 = 0
	y1 = 0.16 * y
	return (x1, y1)
def f2(point): # 85%
	x = point[0]
	y = point[1]
	x1 = 0.85 * x + 0.04 * y
	y1 = -0.04 * x + 0.85 * y + 1.6
	return (x1, y1)
def f3(point): # 7%
	x = point[0]
	y = point[1]
	x1 = 0.2 * x - 0.26 * y
	y1 = 0.23 * x + 0.22 * y + 1.6
	return (x1, y1)
def f4(point): # 7%
	x = point[0]
	y = point[1]
	x1 = -0.15 * x + 0.28 * y
	y1 = 0.26 * x  + 0.24 * y + 0.44
return (x1, y1)
```
Then I use a very inefficient way to set the probability of each equation:
```python
choices = []
choices.append(1)
for i in range(85):
	choices.append(2)
for i in range(7):
	choices.append(3)
for i in range(7):
    choices.append(4)
```
Then use random to pick one of 1, 2, 3, 4 from choices:
```python
while True:
	print(i)
	function = random.choice(choices)
	print(function)
	if function == 1:
		tracepoint = f1(tracepoint)
		drawdot(tracepoint)
	elif function == 2:
		tracepoint = f2(tracepoint)
		drawdot(tracepoint)
	elif function == 3:
		tracepoint = f3(tracepoint)
		drawdot(tracepoint)
	elif function == 4:
		tracepoint = f4(tracepoint)
		drawdot(tracepoint)
	print(tracepoint)
    i += 1
```
`drawdot` is a function I wrote with turtle that draws a dot (it takes and returns tuples).
So we can use an infinite loop to keep iterating and draw the Barnsley fern.

Here is the result:

![](/image/barnsley-fern.png)

You can clearly see that this picture is all made of dots. The Sierpinski triangle can be drawn in a similar way.
## References
https://en.wikipedia.org/wiki/Barnsley_fern

https://en.wikipedia.org/wiki/Affine_transformation

https://zh.wikipedia.org/wiki/分形 (in Chinese)
## Source code
https://github.com/jayin92/Barnsley-fern

Run leaves.py
