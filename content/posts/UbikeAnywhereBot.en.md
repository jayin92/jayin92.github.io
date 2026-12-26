---
title: "My First Telegram Bot: @BikeAnywhereBot"
description: "At SITCON Camp 2019, my teammates and I built a bot that plans YouBike routes"
date: 2019-08-22
keywords: "SITCON Camp, project, chat bot, telegram bot, YouBike, Ubike"
tags: ["Project", "Telegram", "Python", "SITCON"]
aiTranslated: true
draft: false
---

> Github Repo: [https://github.com/jayin92/UBikeAnywhereBot](https://github.com/jayin92/UBikeAnywhereBot)


## Why I made this
When I travel to other cities or go to events there, I often use Ubike (YouBike, the public bike system in Taiwan) to get around. But I don't know the area or where the stations are, so I have to switch like crazy between the browser and the map on my phone to find the right station and the right route. It's really annoying. Doing that while riding a bike is also really dangerous. So at SITCON summer camp, I felt that we really needed something for this, and we made it the topic of our hackathon.

## What it does
This Telegram bot is a Ubike route planner that I made at SITCON summer camp. It finds the closest available Ubike stations to where you start and where you want to go, and sends you the navigation route. It also tells you how many bikes and empty slots the two stations have right now.


## Telegram ?
> Telegram is a cross-platform instant messaging app. Its clients are free and open source software, but its server is proprietary. Users can send each other encrypted and self-destructing messages, photos, videos, and all other types of files. There are official clients for phones (Android, iOS, Windows Phone), computers (Windows, macOS, Linux), and the web. The official API is also open, so there are many third-party clients to choose from, and several of them have Chinese built in. *From Wikipedia (translated)*

Telegram is a messaging app, but a really powerful one. You can upload files up to 1.5 GB, it has great group management and end-to-end encryption, all your chats are backed up in the cloud (so you don't lose all your chat history when you change phones, like in a certain messaging app), you can log in on many devices at the same time, and so on...

More importantly, we can use the official API to build our own bot. Even better, there is already a Python library that you can use directly: [python-telegram-bot](https://github.com/python-telegram-bot/python-telegram-bot). This made the development much easier.
## How to use it
After installing Telegram, you can use our bot with this link:
[https://t.me/bikeanywherebot](https://t.me/bikeanywherebot)

The bot first asks where you start and where you want to go (it supports fuzzy search). Then it uses the government's PTX API to get the name, location, number of bikes, and number of empty slots of every Ubike station in Taiwan. With these, it finds the closest available stations to your start and your destination. Then it puts these four locations into Google Maps navigation, and that's it.

You can find more details in our slides: [https://docs.google.com/presentation/d/1lNG2SYwuUna-86FPnBUql_JN1xgufkv2j6Hai_BKe2E/edit](https://docs.google.com/presentation/d/1lNG2SYwuUna-86FPnBUql_JN1xgufkv2j6Hai_BKe2E/edit) (in Chinese)

## Library
We mainly used these libraries in this project:
- `telegram` (this is python-telegram-bot)
- `requests` to get data from the APIs
- `json` to turn JSON into native Python dictionaries
- `configparser` to read config.ini

## API
We mainly used two APIs in this project. One is Google's Firebase, for generating Dynamic Links. The other is the government's PTX (Public Transport Data eXchange) platform, for looking up the locations of Ubike stations, the live number of bikes, and so on...

At first we didn't find PTX, which has everything in one place. We found the open Ubike data of each city instead, and not every city's open data platform even has it. This was a pain, because we had to spend a lot of time handling the different data formats of each city, and also apply for an API key on each platform. Luckily, one of our teammates later found the government's PTX platform. It has the data of every city with public bikes, and you only need one API key, so getting the data became really easy.

We make the navigation link by working out how the URL is built. The format looks like this:
[https://www.google.com/maps/dir/?api=1&origin=海洋大學&destination=臺灣大學&waypoints=臺北動物園|臺北101&travelmode=driving](https://www.google.com/maps/dir/?api=1&origin=海洋大學&destination=臺灣大學&waypoints=臺北動物園|臺北101&travelmode=driving)
- origin: where you start (can be coordinates, a place name, or a Google placeID)
- destination: where you want to go (can be coordinates, a place name, or a Google placeID)
- waypoints: stops in between (same format as above, separated by `|`)
- travelmode: how you travel (driving, walking, motorcycling, etc...)
So if you click the link above, you will see the navigation screen of Google Maps. The route is **National Taiwan Ocean University → Taipei Zoo → Taipei 101 → National Taiwan University**, and the travel mode is driving.

As you can see, this URL is really ugly if you send it directly to users, and it doesn't open the Google Maps app directly either. While I was trying different URL shorteners, a teammate found something called Dynamic Link. It's a service from Google Firebase. It can not only shorten a URL, but also give it your own domain ([https://bikeanywhere.page.link](https://bikeanywhere.page.link)). Even better, it can open the Google Maps app automatically, so users don't have to do anything else. This thing is just perfect.

## Development
I think we only started developing on the fourth day of the camp. Before that, we were just collecting information. They also only started teaching us how to use the python-telegram-bot library on the evening of the third day. I was really scared that we couldn't finish our project QQ. So I spent about an hour going through the rest of the slides and doing the exercises, and then I just started trying things out. But we hadn't even started writing the backend at that time, so I was only getting used to the library and looking into webhooks (which we didn't use in the end).

On the fourth evening, our whole team finally started building UbikeAnywhereBot. Another teammate and I did the backend. I did the PTX part, and he did Google Maps. My job was to wrap the Ubike station data into a function that is easy to use, and to put the whole backend together. One thing I can mention here: you know how our bot finds the closest station? I actually did that with brute force. I checked, and there are not that many stations in Taiwan (1747), and calculating distances from coordinates is not hard. It turned out I was right. The brute force search takes so little time that you can ignore it. I think the whole backend took me and the other teammate an hour and a half. Just when we thought we didn't have to stay up late that night, we found out that something was wrong with how the frontend work was split, and it was going a bit slowly. So somehow I ended up on the frontend too. Then we pulled an all-nighter and forced the whole thing out in 8 hours. (The Handler in python-telegram-bot is really annoying. If you don't remove it, it actually conflicts = =) Friday morning was just crazy bug fixing, like sorting out different users messing with each other (user_data is awesome). It still blew up a little during the demo, but overall I was really happy with it hehe.

## Thoughts
I thought that a hackathon would teach me how to split up work in a project, but it seems we didn't really split much QQ. But this experience really taught me what racing against time means. I had never coded until 3 a.m. and then got up at 7 to continue. And what we made can really be used, so it felt really, really rewarding. I hope I get to do this kind of development again.
