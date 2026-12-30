---
title: Elsewhere: ten seconds before I scroll
date: 2026-12-30
summary: Why I made an Android home screen that waits ten seconds before opening the apps I open out of boredom.
description: Elsewhere is a free, open source Android home screen that adds a 10-second pause before distracting apps and hides them at night. Why I made it, what broke and how AI helped.
sprite: door
tags: Kotlin, Jetpack Compose, Material 3, MVVM, Coroutines, Gradle
---

I kept opening apps out of boredom. I would unlock my phone, tap an icon without thinking and lose far more time than I meant to.

I wanted less doomscrolling, less social media and less browsing late at night. So I made a home screen for my phone that helps with that. It's called **Elsewhere**.

## Why not just block everything?

I still need my phone. WhatsApp, maps and my bank are all on it.

Blocking apps didn't fit. A block is easy to switch off when it gets in the way. I also didn't want social apps hidden all day, because I may get messages there.

A basic phone would fix the scrolling, but it would take the useful apps away too.

## Ten seconds to choose

The home screen is where it all starts. If I had my own, I could decide which apps show up, when they appear and how they open.

So when I tap a distracting app, Elsewhere doesn't open it right away. It counts down from ten. While I wait, it shows how many times I've opened that app today and one of my own ideas for something better to do. Then I can open it or say "Never mind".

The app is still there. I just have to mean it.

## What it does

![The Elsewhere home screen, with a large clock, six apps and a dock with four more](elsewhere/home.png) ![The search screen, with apps sorted into groups such as Travel, Photos and Tools](elsewhere/search.png) ![The pause before Chrome opens, with a countdown at 8, the text "Opened 3 times today" and the idea "Go for a short walk"](elsewhere/wait.png)

- **A pause** of 10 seconds before distracting apps.
- **Night hours**, from 22:00 to 07:00 by default. Distracting apps and browsers disappear until morning.
- **Scrolling time**, if you want it. The apps you choose only appear at a set time, such as one hour a day.
- **"Are you sure?"** before you loosen a rule, with its own countdown.
- **Search in groups**, one swipe up from the home screen. You can rename the groups and move apps between them.
- **A short setup** that suggests which apps are distracting and sets aside the ones that surely help, such as banks and maps.

It has no ads, no account and no internet permission, so it can't send anything anywhere.

It slows you down, but it doesn't lock you out. Opening an app from a notification or a link still skips the pause.

This is the idea in 50 seconds, with sound. The pause is sped up in the video. The real one takes ten seconds.

![3D animated video, 50 seconds: someone loses almost two hours to their phone at night, then uses Elsewhere, which makes them wait and choose before opening an app](elsewhere/elsewhere.mp4)

## What went wrong

### The night that didn't end

While testing, I changed my night hours from 22:00-07:00 to 22:00-18:00. Then I changed them back. My apps didn't return.

At the time, any change that made a rule looser had to wait 24 hours, so I couldn't switch the rules off on an impulse. Going back to my normal hours counted as looser, so it had to wait too. Choosing the old time again only restarted the 24 hours.

The first fix kept the delay and added an undo and a second confirmation. It worked, but it was too complicated. So I dropped the delay.

Now a stricter change applies at once and can be undone for 10 minutes. A looser one asks "Are you sure?" and waits 10 seconds. During night hours, it's refused.

### One swipe, two jobs

A swipe up opens search, so I expected a swipe down to close it. But the same swipe also scrolls the list. The list always took it first.

Now the first swipe takes you back to the top of the list. The next one closes search.

## How AI was involved

Claude Opus 5.6 wrote the code and the tests. It also suggested features, some of which I turned down. The idea, the planning and the decisions were mine. I tried the versions on my phone and sent back what felt wrong. We made the video in a similar way: I directed it and chose its style. Claude modelled and animated it, all with code.

I would probably be able to build the app myself, but not even close to as fast. This way I could focus on the project itself instead of code problems. I think the app is better designed because of it.

What I'm most proud of is that the whole idea works the way I planned it, even though I didn't write the code. I used a lot of what I learned in computer engineering, mostly software architecture and human-computer interaction.

## What I learned

Tests are really important and user testing is even more. I only found the night hours problem because I was using the app myself. Later, feedback from a friend led to a better setup, one that leaves you with fewer apps to decide about.

I also feel like I open social media way less, thanks to a simple timer. That's only my impression after less than one day, so I'll see if it lasts.

## What's next

This is an early version and it has only been used on one phone, mine. Next I want to use it for longer, test it on other brands and Android versions and try it with a real screen reader. Google Play may come later.

## Try it

If you lose time to your phone the way I do, you can try it. It's free and needs Android 11 or newer.

- [Download Elsewhere](https://github.com/AlexDTT/elsewhere/releases/latest)
- [See the code](https://github.com/AlexDTT/elsewhere)

Then [tell me what you think](https://github.com/AlexDTT/elsewhere/issues), especially what annoyed you. I made it with myself in mind, but maybe you have a similar problem. It won't be finished until other people have tried it.
