---
title: >-
  What are Swarm and Git? What I learned after watching xQc's stream highlight
  of making a game with AI
published: 2026-12-20T00:00:00.000Z
description: >-
  A streamer who doesn't know how to code at all managed to make a game just by
  directing a whole swarm of AIs. After watching his stream highlight, I want to
  talk about a few concepts he brought up in the simplest terms possible: AI
  agents, Swarm, and that phrase "do the git thing".
tags:
  - AI
  - Git
category: Tech
draft: false
lang: en
---
<!-- 此檔由 scripts/translate-posts.mjs 自動產生，請修改原文：src/content/posts/2026/xqc-swarm-git/index.md -->

## Preface: How far can you get without knowing how to code, purely by giving prompts?

Recently, I've watched quite a few [xQc](https://www.youtube.com/@xQcOW) stream highlights: he yells into the microphone, and a whole group of AIs on screen helps him write code.

I have to admit, xQc really knows how to make engaging content, and I chuckled at his antics several times. But after the laughter subsided, I realized that he was also constantly running into the real pain points of development. For instance, without version control, the game lacked a reference point or a save point to roll back to, and the things the AI generated were frequently not what he wanted, yet he couldn't go back.

Stumbling along the way like this, he actually brought up quite a few real-world concepts. In this post, I want to share a few of these terms. They aren't just streaming memes; they are genuinely used tools in AI coding workflows.

## What is an AI agent?

The ChatGPT and Claude we usually use are mostly "you ask a question, it gives an answer."

**AI agent** goes a step further: you give it a task, and it will **do the work itself**. It will open files, write code, run it, check the results, fix errors on its own, and keep going until the task is complete.

You can think of it as an **intern who does things on their own**. You say "help me build a login page," and instead of just giving you suggestions, it actually builds the page.

> And xQc is even wilder—he hired a whole bunch of interns all at once. It basically looked like an AI sweatshop.

## Swarm it! One person isn't enough, so call in a crowd

A single agent basically works sequentially, finishing one thing before moving to the next. But making a game requires characters, maps, items, sound effects... doing them one by one is simply too slow.

So xQc's approach is: **summoning many agents at once to divide and conquer.** This is what he often calls **Swarm**.

> During the streams, he would sometimes shout **Zerg it**. Zerg refers to the race in *StarCraft* that overwhelms opponents with sheer numbers, so "Zerg it" means "spawn even more agents," roughly ten times the scale of a Swarm. This isn't a formal technical term, but rather gaming slang.

To use a kitchen analogy:

- **A single chef**: Cuts the vegetables, then makes the soup, then grills the meat, and finally plates the dish—doing everything step by step.
- **A whole kitchen**: Someone cuts vegetables, someone makes soup, someone grills meat. Everyone starts working simultaneously, and dishes come out much faster.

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

As he kept scaling it up, the head of OpenAI Codex even showed up personally to teach him how to get **up to 128 agents running simultaneously**, while also reminding everyone: doing this will burn through your usage limits, so definitely don't try this at home.

It sounds amazing, but with a bunch of AIs working simultaneously, troubles follow right along.

## Disaster zone: Half of the AIs are modifying an old version of the game

Imagine twenty chefs cooking in a kitchen at the same time, but:

- Some received an **outdated recipe** and are cooking using methods that are no longer wanted.
- Two people are **modifying the same dish simultaneously**—you add salt, I add sugar, and in the end, no one can explain why the flavor changed.
- Someone ruins a dish, but **no one remembers what the originally good version tasted like**, and they can't go back even if they want to.

xQc's stream literally staged this exact scene: **half of the agents were modifying an old version of the game.** Combined with agents editing the exact same file at the same time and his computer being dragged to a crawl by the massive horde of agents, the situation became extremely chaotic.

At this point, the solution is that famous catchphrase: **"do the git thing."**

The funniest part is that he had no idea what Git was at the time, and even installed it with the help of chat viewers, but he still said: "I don't know what that is, just do it anyway."

## What is Git?

If you play games, you definitely understand **saving your game**.

Save before fighting a boss; if you lose, load the save and go back to the state before the boss fight to try again. **Git is a tool for saving your project's progress.**

It has a few core concepts. Translated into gaming terms:

| Git Term | Plain English Translation | Gaming Analogy |
| --- | --- | --- |
| commit | Save a version | Save game |
| checkout old commit | Go back to a previous version | Load save |
| branch | Create a branch | Open a new save slot to test a new playstyle |
| merge | Merge the branch back | Merge progress from the new save back to the main storyline |

The most crucial of these is **branch**. Every agent works on **its own copy**, so they won't step on each other's toes; after finishing, the results are merged back into the main storyline.

```mermaid
flowchart LR
    Main1["main<br/>v1"] --> Main2["main<br/>v2"]
    Main1 --> A["Branch A<br/>Agent 1: Characters"]
    Main1 --> B["Branch B<br/>Agent 2: Map"]
    A --> Main2
    B --> Main2
```

Going back to the kitchen analogy:

- **Every chef gets a copy of the latest recipe**, so no one ends up with an old version.
- Everyone **makes edits on their own copy**, avoiding writing on the exact same sheet of paper at the same time.
- Every time an edit is finished, **a version is saved**, so if something gets ruined, you can revert to the last delicious version at any time.

Therefore, Swarm makes work faster, and Git keeps this crowd of AIs **from falling into complete chaos**. Pairing the two together makes them genuinely useful.

> I first experienced this during a college class. Back then, using Git to build a project with classmates for the first time meant we often spent tons of time resolving conflicts when everyone tried to merge their changes. But that experience also made me understand how important Git is: it lets us keep track of the project's state at any time, and thanks to version control, the project could be built smoothly step by step.

## Actually, the website you are reading right now also runs on Git

Writing this made me realize that Git is actually not far from me at all.

All the files for this blog are hosted on GitHub. Every time I write a new post or change some settings, I:

1. `git commit`: Save a version and write down what was changed this time.
2. `git push`: Upload the save to GitHub.
3. Once GitHub receives it, it automatically rebuilds and launches the website.

There's no need to fear breaking things either; Git can restore files to the previous save point. In the past, I just thought Git was "the command you have to type to upload a website." After watching xQc's stream, I truly grasped why it's so important.

If you are interested in setting up a website, you can check out my previous post [Astro 部落格架站入門](/posts/2026/astro-setup-guide/), which utilizes Git and GitHub.

## Conclusion

Seeing the game xQc finally created actually looking quite decent, I couldn't help but admire his persistence, along with his ability to turn the whole process into an entertaining stream.

But this also got me thinking: in this era where AI is everywhere, someone who doesn't understand programming at all and doesn't even know technical terms can still build a game with a bunch of AI agents. Although the token consumption was fierce, he himself once said "I'm ready to drop $100,000 anyway," so clearly he's not short on cash.

Conversely, if even non-coders can achieve this, then for people with technical skills, AI is like having an entire team at your disposal. The more solid your fundamentals are, and the better you know how to command these AIs, the smoother and faster your future development will be.

## References

- [How XQC Is Building Games With AI Without Writing Code（MindStudio）](https://www.mindstudio.ai/blog/xqc-ai-vibe-coding-streamer)
- [OpenAI's Codex chief shows xQc how to put up to 128 AI agents to work on his game（CryptoSlate）](https://cryptoslate.com/openais-codex-chief-shows-xqc-how-to-put-up-to-128-ai-agents-to-work-on-his-game/)
- [Swarm it meaning: xQc's AI words, explained（Ergini）](https://ergini.com/blog/swarm-it-meaning)
- [xQc AI Academy：整理直播片段的學習網站](https://xqc.academy/)

> This is a sharing post written after watching xQc's stream highlights, putting what I understood into as simple terms as possible. If there are any mistakes, please let me know in the comments!
