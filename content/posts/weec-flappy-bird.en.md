---
title: "Flappy Bird Extra Material | NYCU Winter Camp"
date: 2023-01-29T13:03:32+08:00
description: "Extra material for the class I taught at a winter camp at NYCU"
tags: ["NYCU", "Processing"]
outline: true
aiTranslated: true
draft: false
---
## Before we start

We had less class time this time, so I couldn't teach you all the syntax used in Flappy Bird. I put the more advanced ideas here as extra material, so take a look if you are interested. It's mainly about arrays, for loops, and classes.

I also put some commonly used Processing functions at the beginning, with how to use them and some small examples. If you forget the syntax while coding, you can look it up here. But I encourage you to read the official Processing reference directly. I don't think the English is too hard, so give it a try. It's also a bit more complete.

## Class material
- [Code on GitHub](https://github.com/jayin92/twyc-winter-camp)
- [Slides](https://slides.com/jayinnn_nycu/winter_camp) (in Chinese)
- [Official Processing reference](https://processing.org/reference)
- [Extra material](/en/posts/weec-flappy-bird/) (this post)

## Common functions
### `background()`

Sets the background. The arguments can be r, g, b, or an image (PImage).

### `rect()`
Draws a rectangle.

`rect(a, b, c, d)`. `(a, b)` is the position of the rectangle. Whether it's the top left corner or the center depends on `rectMode`.

`(c, d)` is the width and height of the rectangle.

### `rectMode()`
Sets what position `a, b` stands for in `rect()`.

It can be `rectMode(CORNER)` or `rectMode(CENTER)`.

- `CORNER`: the top left corner
- `CENTER`: the center

Here is an example:
```processing
size(400, 400);
rectMode(CORNER);  // Default rectMode is CORNER
fill(255);  // Set fill to white
rect(100, 100, 200, 200);  // Draw white rect using CORNER mode

rectMode(CENTER);  // Set rectMode to CENTER
fill(100);  // Set fill to gray
rect(200, 200, 120, 120);  // Draw gray rect using CENTER mode
```

![](/image/rectMode.png)

### `line()`

Draws a line.

`line(a, b, c, d)`. `(a, b)` is the first point of the line, and `(c, d)` is the second one.

The width and color of the line are controlled by `strokeWeight()` and `stroke()`.

### `stroke()`

Controls the color of lines and the outline of shapes.

- `stroke(r, g, b)`. `r, g, b` are red, green, and blue. They must all be between 0 and 255.
- `stroke(grayscale)`. `grayscale` is how gray it is. 0 is black, and 255 is white.

### `strokeWeight()`

Controls how thick lines and the outline of shapes are.

`strokeWeight(w)`. `w` is the width of the line in pixels.

### `fill()`

Controls the fill color of shapes.

- `fill(r, g, b)`. `r, g, b` are red, green, and blue. They must all be between 0 and 255.
- `fill(grayscale)`. `grayscale` is how gray it is. 0 is black, and 255 is white.

```processing
void draw(){
  size(400, 400);
  fill(204, 102, 0);
  rect(120, 80, 220, 220);
}
```

![](/image/fill.png)

### `noFill()`

Doesn't fill the shape with any color.

Just call `noFill()`.

```processing
void setup(){
   size(400, 400);
}
void draw(){
  rect(60, 40, 220, 220);
  noFill();
  rect(120, 80, 220, 220);
}
```

![](/image/noFill.png)


### `PImage`

An object that stores an image. You can think of it as a data type.

It's used together with `loadImage()`.

### `loadImage()`

Loads an image and stores it in a `PImage`.

### `image()`

Draws the image in a PImage on the screen.

- `image(img, a, b, c, d)`. `img` is a `PImage` object. `(a, b)` is the position of the image. Whether it's the top left corner or the center depends on `imageMode()`. `(c, d)` is the width and height of the image.

### `imageMode()`

Sets what position `(a, b)` stands for in `image()`.

It can be `imageMode(CORNER)` or `imageMode(CENTER)`.

- `CORNER`: the top left corner
- `CENTER`: the center

## Arrays and for loops

In class, we wrote a small paint program that can draw lines and erase them. What if we want to change the mouse cursor to a cross, like in Paint?

Some of you may think: easy, just draw two lines that cross at `(mouseX, mouseY)`. The code would look something like this:

```processing
void setup(){
  size(800, 600);
  background(255, 255, 255); // R, G, B
  stroke(0, 0, 0); // R, G, B
  strokeWeight(4); // line width
  noCursor(); // hide the mouse cursor
}

void draw(){
  if(mousePressed && mouseButton == LEFT){
    strokeWeight(4);
    stroke(0, 0, 0);
    line(pmouseX, pmouseY, mouseX, mouseY);
  } else if(mousePressed && mouseButton == RIGHT){
    stroke(255, 255, 255);
    strokeWeight(20);
    line(pmouseX, pmouseY, mouseX, mouseY);
  }
  strokeWeight(2);
  line(mouseX - 10, mouseY, mouseX + 10, mouseY);
  line(mouseX, mouseY - 10, mouseX, mouseY + 10);
}
```

Try copying the code above into Processing and see what happens.

You will see that the screen becomes this:

![](/image/paint_cursor_wrong.png)

The cross does show up on the screen. But we never clear the screen, so once a cross is drawn, it never goes away. This is of course not what we want. So some of you may think: maybe I can clear the screen every time. Then the code becomes this:

```processing
void setup(){
  size(800, 600);
  background(255, 255, 255); // R, G, B
  stroke(0, 0, 0); // R, G, B
  strokeWeight(4); // line width
  noCursor(); // hide the mouse cursor
}

void draw(){
  background(255, 255, 255); // R, G, B
  if(mousePressed && mouseButton == LEFT){
    strokeWeight(4);
    stroke(0, 0, 0);
    line(pmouseX, pmouseY, mouseX, mouseY);
  } else if(mousePressed && mouseButton == RIGHT){
    stroke(255, 255, 255);
    strokeWeight(20);
    line(pmouseX, pmouseY, mouseX, mouseY);
  }
  strokeWeight(2);
  line(mouseX - 10, mouseY, mouseX + 10, mouseY);
  line(mouseX, mouseY - 10, mouseX, mouseY + 10);
}
```

If you run this code, the cross follows the mouse and doesn't repeat anymore. But when we want to draw a line, the screen is cleared every time, so our lines can't stay on the screen.

So what should we do now?

That's right, we can save the coordinates the mouse has passed through. After the screen is cleared, we use this "history" to draw everything again.

But the mouse passes through a lot of points, maybe tens of thousands. One coordinate needs two variables, so do we have to declare 10000 variables, from `int x1` to `int x10000` and from `int y1` to `int y10000`?

No, we can use something that every programming language has: arrays!

### Arrays?

If we want to declare five integer variables without an array, we can write this:

![](/image/array1.png)

We only have five variables now, but if we need 10000 integer variables, we can't write 10000 lines. That's too tiring. This is where **arrays** come in:

![](/image/array2.png)

In Processing, you declare an array like this:

![](/image/array3.png)

Note that we can use square brackets `[]` to get the variables in an array. In the example above, `x[0]` is the first integer in the array, `x[1]` is the second one, and so on. `x[i]` is the `i+1`-th integer.

### for loops

Arrays are often used together with for loops. Here is the syntax of a for loop:

![](/image/for.png)

With the array from before, it's usually used like this:

```processing
void setup() {
  int[] x = {1, 2, 3, 4, 5}; // another way to declare an array
  // x.length gives you the number of variables in the array
  for(int i=0;i<x.length;i++){
    println(x[i]);
  }
}

void draw(){
  // pass
}
```

### Let's put it all together!
With what we just learned, we can now declare four arrays to store the history of `pmouseX`, `pmouseY`, `mouseX`, and `mouseY`. The code looks like this:

```processing
int[] px = new int[10000];
int[] py = new int[10000];
int[] x = new int[10000];
int[] y = new int[10000];
int idx = 0;

void setup(){
  size(800, 600);
  background(255, 255, 255); // R, G, B
  stroke(0, 0, 0); // R, G, B
  strokeWeight(5); // line width
  noFill();
  noCursor();
}

void draw(){
  background(255, 255, 255); // R, G, B
  if(mousePressed){
    px[idx] = pmouseX;
    py[idx] = pmouseY;
    x[idx] = mouseX;
    y[idx] = mouseY;
    idx = idx + 1;
  }
  for(int i = 0; i < idx; i++) {
    strokeWeight(5);
    line(px[i], py[i], x[i], y[i]);
  }
  strokeWeight(2);
  line(mouseX - 10, mouseY, mouseX + 10, mouseY);
  line(mouseX, mouseY - 10, mouseX, mouseY + 10);
}
```

You may notice that this code doesn't have an eraser. If you are interested, try to write one yourself.

## Classes

Processing is actually written in Java at its core. Processing code is first turned into Java code, and then Java compiles it into an executable.

Java is a highly object-oriented programming language. Basically, every variable can be seen as an object.

In Processing, we use the keyword `class` to create a new kind of object.

An object has many members. A member can be a variable, an object, or a function, like in this code:

```processing
class bird {
    float xPos;
    void move() {
        xPos = xPos - 10;
    }
}
```

The float `xPos` is a member variable, and `void move()` is a member function. A member function can freely change the member variables and objects.

There is something special in an object: the constructor. It's a bit like a function, and it's used to create a new object. But it's declared a bit differently from a function:

```processing
class bird {
    float xPos;
    void move() {
        xPos = xPos - 10;
    }
    bird(float init_xPos){
        xPos = init_xPos;
    }
}
```

That `bird(float init_xPos)` is the constructor. Note that you don't write a return type for it, so it's different from normal functions.

When we declare an object, we can use the constructor to create it, like this:

```processing
class bird {
    float xPos;
    void move() {
        xPos = xPos - 10;
    }
    bird(float init_xPos){
        xPos = init_xPos;
    }
}

bird b = new bird(100);
```

If we want to call a function or change a value from the outside (that is, not inside the class definition), we can use `.`:

```processing
class bird {
    float xPos;
    void move() {
        xPos = xPos - 10;
    }
    bird(float init_xPos){
        xPos = init_xPos;
    }
}

bird b = new bird(100);

b.xPos = 1000;
b.move();
```
