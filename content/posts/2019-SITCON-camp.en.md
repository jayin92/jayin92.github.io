---
title: "Looking Back at SITCON Camp 2019"
description: "My five days at SITCON Camp."
keywords: "SITCON, SITCON Camp, computer science, summer camp"
date: 2019-08-25
tags: ["SITCON", "Computer Science"]
aiTranslated: true
draft: false
---

## Before we start

I didn't know that SITCON (Students' Information Technology Conference) had a summer camp. A classmate dragged me into it (because there's a group discount www), and it didn't clash with my trip to the US, so I just went for it without thinking.

I had known about the SITCON conference for a long time. I wanted to go this year too, but I didn't pay attention to the sign-up dates and missed it QQ.

When I signed up for the camp, I wrote down the projects I had made and said that I wanted to use this chance to get to know the tech community better. And I was lucky enough to get in www.

<!-- more -->
## Day 0

I didn't want to get up early on Day 1 to catch the train at Taoyuan station, so on Day 0 I went to National Taiwan Ocean University (NTOU) with my classmate.

![](/image/sitcon1.jpg)

We could check in until 9, so I suggested going to the Keelung Miaokou Night Market and having dinner there. We didn't know you could leave your luggage at the station, so we dragged our suitcases around the night market for an hour and a half. We ate tempura, an oyster omelet, a thick seafood soup, and tofu pudding (this one filled us up the most www).

![](/image/sitcon2.jpg)

On the way to NTOU, the bus stop got us. The same stop actually has two signs??? We just watched two buses drive past us QQ.

We got to NTOU around 8 p.m. Two of our roommates were already in the room. We didn't know them at all, so nobody talked in the room on Day 0. So awkward QQ.

I have to say, the bathrooms in the NTOU dorm are really super new, so different from the rooms. My reasonable guess is that they've been renovated.

## Day 1

The morning of Day 1 was check-in and icebreakers, and all kinds of punishments QQ. Another person on my team and I lost at Cockroach Poker, so we had to yell "Oh, my Romeo" and "Oh, my Juliet" at each other in front of everyone. So embarrassing. It was my first camp ever, and the first day was already this exciting.

The afternoon was basic Python syntax. I had used Python before, so the class was pretty easy. I didn't want to be too bored, so I helped write the shared notes and reviewed the syntax along the way. I have to say, the speed of the class really scared me a bit. If I didn't already know the basics, I'd probably be lying dead on the floor.

In the evening we continued with Python, and the speed was still just as scary.

## Day 2

After breakfast, they had us compete in a game on telegram. At first I thought we'd be in the top three, but we got totally destroyed. I think we were only sixth QQ.

After the game, we learned the basics of networks, HTTP, and RESTful. I had read Wikipedia pages about networks before, but never learned it systematically. This class used ncat and Wireshark to show us how networks work. I think it was awesome!!!

After lunch was splitline's class, which went over some basic ideas of information security. I knew nothing about security, so it gave me a basic picture.

Then we continued with Python syntax. I think it was functions. Anyway, it was still really fast. The evening was supposed to be a secret activity, but Day 3 was a typhoon day and we couldn't use the computer classroom, so they swapped it with the classes from the morning of Day 3: package management, pip & requests, and handling json data. So we had Python all afternoon and all evening, and everyone was dead tired QQ.

We also decided on our hackathon topic on Day 2. It's a bot that plans Ubike (YouBike, the public bike system in Taiwan) routes. I think it's pretty useful.

## Day 3

Because Day 3 was a typhoon day, we only had to get up at ten. This was really super nice, because we had to get up at 7 on the days before. Three more hours of sleep really make a big difference. I felt great that morning.

The secret activity in the morning of Day 3 was locking everyone in small rooms to solve puzzles. After solving four of them, you could play a small quiz game, but with all computer science questions. It had quite a few bugs, though. One question even had two options that were exactly the same, but only one of them was right. Sadly, we picked the wrong one every time = =

Then we were locked in another small room to eat lunch and discuss the hackathon. Most of the discussion time actually went into installing oh my zsh and teaching a bit of how to use Github (?)

The afternoon was a secret activity too, which was really an RPG. Some of the levels were pretty interesting, especially the git one. But I want to complain about the one where you put a QR Code back together. The pieces were way too small, and why did our team have 3 of them = =

The wind and rain were actually pretty small in the evening, so we ran back to the computer classroom for the telegram bot class. We used a Python library called python-telegram-bot. The class went over its syntax and how to get a bot from BotFather. I noticed that we might be a bit short on time to finish our bot, so I spent about an hour reading the rest of the slides and doing the exercises, and then just started trying to build it. But we hadn't even started on the backend then, so I was only getting used to the library and looking into webhook (which we never used in the end).

## Day 4

The morning was a tour of the communities. At the PyCon booth I answered one super easy question (?) and got a PyCon 2017 shirt (that shirt is really nice), and at the GDP booth I got a TensorFlow shirt from a Kahoot. But that one is an XL, a bit too big for me QQ.

There were a lot of interesting communities. For example, Mozilla was promoting a project called [Common Voice](https://voice.mozilla.org/zh-TW), which collects the voices of volunteers so machines can learn how real people talk. It's an easy way to give something back to society (?), and I think it's pretty meaningful.

In the afternoon we got to meet some big names in tech. I picked PCMan and Birdman (I had heard of PCMan and thought PCMan was amazing, that's why I picked this one).

PCMan used to be an attending physician in rheumatology and immunology at Taipei Veterans General Hospital. Before the college entrance exam, PCMan got interested in computers, but thought it would be okay to try medicine first, so PCMan went to Yang-Ming for medical school and stayed in medicine. After some years as an attending physician, PCMan still wasn't that into medicine, so PCMan went to NTU for a master's in CS, and is now a senior engineer at Appier.

Birdman has already started three companies. The first two were bought by foreign companies. The third one, CyCraft, focuses on information security. Birdman mainly shared some thoughts from the point of view of a boss.

The evening was hackathon time, aka write code like crazy time. Another classmate and I were on the backend. I did the PTX part (the government's open transport data), and my classmate did Google Maps. My job was to wrap the data of the Ubike stations into functions that are easy to use, and to put the whole backend together. One thing I can mention: our bot has a part that finds the closest station, and I did it with brute force. I looked at it, and there aren't that many stations in all of Taiwan (1747), and computing distances from latitude and longitude isn't hard either. In the end I was right, and the brute force took so little time that you can ignore it. The whole backend took me and my teammate about an hour and a half. Just when we thought we wouldn't have to stay up late, we found that the work on the frontend wasn't divided very well and it was going a bit slow. So somehow I jumped over to the frontend, and ended up staying up all night and forcing the whole program out in 8 hours (the Handler in python-telegram-bot is really annoying. It even conflicts if you don't remove it = =)

## Day 5

The last day was the day to present our bots. I think I got up around 7, because we still hadn't fixed users fighting with each other. We solved it later with user_data, but then found some more small bugs in the flow. I kept fixing them until noon and still wasn't done (I barely ate lunch). Then I thought, whatever, if something goes wrong in the demo we can just restart it www. And something did go wrong in the demo, so we had to restart it QQ

## My thoughts

This is the hardest camp I've ever been to in terms of classes, and also the only one where I stayed up until three.

To our team leaders: Thank you so much to 腋毛 and 任禎 for taking care of us in these five days, and for giving us a lot of ideas for the hackathon. Really, thank you!!!

To my teammates: Thank you for all your help with the project. You guys are really awesome. Special thanks to 靖軒 for the server at National Central University, so our bot had a place to stay for a while.

This time I really learned what racing against time means. I had never written code until 3 a.m. and then got up at 7 to continue. And what we made can actually be used, so it felt really, really rewarding. I hope I get to do this kind of thing again.

I'll be at SITCON 2020!!! (Being on the staff seems pretty nice)

![](/image/sitcon3.jpg)
