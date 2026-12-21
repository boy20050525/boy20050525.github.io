---
title: >-
  What are Swarm and Git? What I learned after watching xQc's stream highlight
  of making a game with AI
published: 2026-12-20T00:00:00.000Z
cover: ../../../../posts/2026/xqc-swarm-git/img/xqc-cover.jpg
description: >-
  A streamer who doesn't know how to code at all managed to make a game by
  commanding a whole group of AIs. After watching his stream highlight, I want
  to talk about several concepts he mentioned in the simplest terms: AI agent,
  Swarm, and that phrase "do the git thing".
tags:
  - AI
  - Git
category: Tech
draft: false
lang: en
---
<!-- 此檔由 scripts/translate-posts.mjs 自動產生，請修改原文：src/content/posts/2026/xqc-swarm-git/index.md -->

## Introduction: How Far Can You Get Without Writing a Single Line of Code, Just by Giving Instructions?

Recently, I've watched quite a few [xQc](https://www.youtube.com/@xQcOW) stream highlights: he yells into his microphone, and an entire group of AIs on screen writes code for him.

I have to admit, xQc really understands stream entertainment, and I was amused by his antics several times. But after laughing, I realized he kept running into real-world development pain points. For instance, without version control, the game had no referenceable or revertible save points, and the things the AI generated were often not what he wanted, yet he couldn't go back.

Stumbling along the way like this, he actually brought up quite a few genuine concepts. In this post, I want to share a few of these terms. They aren't just streaming memes; they are tools actually used in AI coding workflows.

## What is an AI agent?

The ChatGPT and Claude we usually use are mostly "you ask a question, it gives an answer."

**AI agents** go a step further: you give them a task, and they **do it themselves**. They will open files on their own, write code, execute it, check the results, fix errors themselves, and keep going until it's done.

You can think of it as an **intern who does things on their own**. You say, "Help me build a login page," and it doesn't just give you suggestions—it actually builds the page.

> And xQc went even harder: he hired a whole bunch of interns at once, making it look basically like an AI sweatshop.

## Swarm it! One person isn't enough, so summon a crowd

A single agent basically works sequentially, finishing one thing before moving to the next. But making a game requires characters, maps, items, sound effects... doing them one by one is simply too slow.

So xQc's approach is: **summon many agents at once to divide and conquer simultaneously.** This is what he often calls a **Swarm**.

> During his stream, he would sometimes shout **Zerg it**. The Zerg are a race in *StarCraft* that overwhelm opponents with sheer numbers, so "Zerg it" means "spawn even more agents," roughly ten times the scale of a Swarm. This isn't a official technical term, but rather gaming slang.

To use a kitchen analogy:

- **A single chef**: chops vegetables first, then makes soup, then grills meat, and finally plates the food, doing it all dish by dish.
- **An entire kitchen**: someone is chopping vegetables, someone is making soup, someone is grilling meat—everyone starts working at the same time, and food gets served much faster.

```mermaid
flowchart TD
    Boss["xQc: Swarm it!"] --> A["Agent 1<br/>Characters"]
    Boss --> B["Agent 2<br/>Map"]
    Boss --> C["Agent 3<br/>Items"]
    Boss --> D["Agent 4<br/>Sound"]
    A --> Game["Game"]
    B --> Game
    C --> Game
    D --> Game
```

As he went bigger and bigger, the head of OpenAI Codex even showed up personally to teach him how to let agents **run up to 128 simultaneously**, while reminding everyone: doing this will burn through your usage quotas, so please don't try this at home.

It sounds impressive, but when a bunch of AIs work simultaneously, trouble follows right along.

## Disaster Area: Half the AIs Are Modifying an Old Version of the Game

Imagine twenty chefs in a kitchen cooking at the same time, but:

- Someone got an **outdated recipe** and is still cooking using a method that's no longer needed.
- Two people are **modifying the same dish at the same time**—you add salt, I add sugar, and in the end, nobody can explain why the flavor changed.
- Someone ruins a dish, but **no one remembers what the originally delicious version tasted like**, and they can't revert to it.

xQc's stream literally staged this exact scene: **Half of the agents were modifying an old version of the game.** Coupled with agents modifying the same file at the same time and his computer being dragged to the brink of collapse by the massive horde of agents, the situation was chaotic to the extreme.

The solution at that moment was that famous catchphrase: **"do the git thing."**

The funniest part is that he had no idea what Git was at the time, and even had to rely on viewers in the chat to help him install it, but he still said, "I don't know what that is, just do it anyway."

## What is Git?

If you play video games, you definitely understand **saving your progress**.

You save your game before fighting a boss, and if you lose, you load your save, returning to the state before the fight to try again. **Git is a tool for saving your project's progress.**

It has a few core concepts, translated into gaming terms:

| Git Term | Plain English Translation | Gaming Analogy |
| --- | --- | --- |
| commit | Save a version | Save game |
| Roll back to an old commit | Return to a previous version | Load save |
| branch | Create a branch | Open a new save slot to test a new playstyle |
| merge | Merge the branch back | Merge progress from the new save back to the main storyline |

The most crucial among these is **branch**. Every agent works on **its own copy**, so they won't step on each other's toes; once they're done, they merge their results back into the main line.

```mermaid
flowchart LR
    Main1["main<br/>v1"] --> Main2["main<br/>v2"]
    Main1 --> A["Branch A<br/>Agent 1: Characters"]
    Main1 --> B["Branch B<br/>Agent 2: Map"]
    A --> Main2
    B --> Main2
```

Back to the kitchen analogy:

- **Every chef gets a copy of the exact same latest recipe**, so nobody ends up with an outdated version.
- Everyone **makes changes on their own copy**, so they aren't scribbling on the same sheet of paper at the same time.
- Every time something is successfully modified, **a version is saved**, and if it gets ruined, you can revert to the last delicious version at any time.

Therefore, Swarm makes work faster, and Git keeps this group of AIs **from falling into complete chaos**. When the two are paired together, they actually become useful.

> I first experienced this during a college class. That was the first time I used Git to work on a project with classmates, and when everyone had finished their respective changes and needed to merge, we often spent a ton of time resolving conflicts. But that experience also made me understand how important Git is: it lets us keep track of the project's status at any time, and through version control, allows the project to be built smoothly step by step.

## Actually, the Website You're Reading Right Now Runs on Git

Writing up to this point, I realized that Git is actually not far from me at all.

All the files for this blog are hosted on GitHub. Every time I finish writing an article or modify some settings, I do these things:

1. `git add`: Select the files I want to save this time.
2. `git commit`: Save a version and make a note of what was changed.
3. `git push`: Upload the save to GitHub.
4. After receiving it, GitHub automatically rebuilds the website and deploys it online.

There's no need to panic if you break something; Git can restore the files to the previous save. In the past, I just thought Git was "the command you have to type to upload a website," but after watching xQc's stream, I truly grasped why it's so important.

If you're interested in building a website, you can check out my previous post [Astro 部落格架站入門](/posts/2026/astro-setup-guide/), which utilizes Git and GitHub.

## Conclusion

Seeing the game xQc finally created actually shaping up quite nicely made me admire his perseverance, as well as his ability to turn the whole process into an entertaining livestream.

But this also got me thinking: in this era where AI is everywhere, someone who knows nothing about programming and doesn't even know technical terms can build a game with a bunch of AI agents. Although tokens were burned heavily, he himself has said, "I'm prepared to drop $100k on this anyway," so clearly he's not short on cash.

Conversely, if even someone who can't code can achieve this, then for those who *do* understand technology, AI is like having an entire team at your disposal. The more solid your fundamentals are and the better you know how to direct these AIs, the smoother and faster future development will be.

## References

- [How XQC Is Building Games With AI Without Writing Code（MindStudio）](https://www.mindstudio.ai/blog/xqc-ai-vibe-coding-streamer)
- [OpenAI's Codex chief shows xQc how to put up to 128 AI agents to work on his game（CryptoSlate）](https://cryptoslate.com/openais-codex-chief-shows-xqc-how-to-put-up-to-128-ai-agents-to-work-on-his-game/)
- [Swarm it meaning: xQc's AI words, explained（Ergini）](https://ergini.com/blog/swarm-it-meaning)
- [xQc AI Academy：整理直播片段的學習網站](https://xqc.academy/)

> This is a sharing post written after watching xQc's stream highlights, putting what I understood into the simplest terms possible. If there are any mistakes, please let me know in the comments!
