---
title: >-
  What are Swarm and Git? What I learned after watching xQc's stream highlight
  of making a game with AI
published: 2026-12-20T00:00:00.000Z
cover: ../../../../posts/2026/xqc-swarm-git/img/xqc-cover.jpg
description: >-
  A streamer who doesn't know how to code at all managed to make a game just by
  commanding a whole group of AIs. After watching his stream highlight, I want
  to talk about several concepts he brought up in the stream in the simplest
  terms: AI agent, Swarm, and that phrase "do the git thing".
tags:
  - AI
  - Git
category: Tech
draft: false
lang: en
---
<!-- 此檔由 scripts/translate-posts.mjs 自動產生，請修改原文：src/content/posts/2026/xqc-swarm-git/index.md -->

## Introduction: How far can you go without knowing how to code, just by giving prompts?

Lately, I’ve been watching quite a few [xQc](https://www.youtube.com/@xQcOW) stream highlights: he yells into his microphone, and a whole bunch of AIs on screen write code for him.

I have to admit, xQc really understands streaming entertainment, and I laughed out loud at his antics several times. But after the laughter died down, I realized he kept running into real development pain points. For example, without version control, the game lacked a reference point or a rollback save point; the things the AI made often weren't what he wanted, and he couldn't go back either.

By stumbling along the way, he actually brought up quite a few real-world concepts. In this post, I want to share a few of these terms—they aren't just stream memes, but things actually used in AI coding tools.

## What is an AI agent?

The ChatGPT and Claude we usually use are mostly "you ask a question, it gives an answer."

**AI agents** go a step further: you give them a task, and they **do it themselves**. They will open files, write code, run it, check the results, fix errors themselves, and keep going until it's done.

Think of it as an **intern who can get things done on their own**. You say "help me build a login page," and instead of just giving you advice, it actually builds the page.

> And xQc is even more hardcore; he hired a whole bunch of interns at once, making it look like an AI sweatshop.

## Swarm it! If one person isn't enough, call a crowd

A single agent basically works sequentially—finishing one thing before moving to the next. But making a game requires characters, maps, items, sound effects... doing them one by one is just too slow.

So xQc's approach is: **summoning many agents at once to divide and conquer simultaneously.** This is what he often yells out as **Swarm**.

> During his streams, he would sometimes also shout **Zerg it**. The Zerg are a race from StarCraft that overwhelms opponents with sheer numbers, so Zerg it means "spawn even more agents," roughly ten times the scale of a Swarm. This isn't an official technical term, but rather gaming slang.

To use a kitchen analogy:

- **A single chef**: Cuts the vegetables, then makes the soup, then grills the meat, and finally plates the dish, doing everything one step at a time.
- **An entire kitchen**: Someone cuts vegetables, someone makes soup, someone grills meat—everyone starts working at the same time, getting dishes out much faster.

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

He kept scaling it up, to the point where the head of OpenAI Codex personally showed up to teach him how to let agents **run up to 128 at the same time**, while casually reminding everyone: doing this will burn through your usage quota, so definitely don't try this at home.

It sounds impressive, but when a bunch of AIs work simultaneously, trouble follows right behind.

## Disaster zone: Half of the AIs are editing the old version of the game

Imagine twenty chefs in a kitchen cooking at the same time, except:

- Someone got hold of an **old recipe** and is cooking according to a method that's no longer wanted.
- Two people are **modifying the same dish at the same time**—you add salt, I add sugar, and in the end, nobody can explain why the taste changed.
- Someone ruined a dish, but **nobody remembers what the originally delicious version looked like**, and they can't go back.

xQc's stream literally staged this exact scene: **Half of the agents were modifying an older version of the game.** Plus, agents modified the same file at the same time, and his computer was dragged to the brink of crashing by the massive horde of agents—the situation was chaotic to the extreme.

The solution at that moment was that famous catchphrase: **"do the git thing."**

The funniest part is that he had no idea what Git was at the time, and even had to rely on chat viewers to help him install it, yet he still said: "I don't know what that is, just do it anyway."

## What is Git?

If you play games, you definitely understand **saving**.

Save before fighting a boss, load the game if you lose, and go back to the state before the boss fight to try again. **Git is a tool for saving your project.**

It has a few core concepts, translated into gaming terms:

| Git Term | Plain English | Gaming Analogy |
| --- | --- | --- |
| commit | Save a version | Save game |
| Roll back to an old commit | Go back to a previous version | Load game |
| branch | Create a branch | Open a new save slot to test a new playstyle |
| merge | Merge the branch back | Merge the progress from the new save slot back into the main storyline |

The most crucial of these is **branch**. Every agent works on **its own copy**, so they don't step on each other's toes; once they are done, they merge the results back into the main line.

```mermaid
flowchart LR
    Main1["main<br/>v1"] --> Main2["main<br/>v2"]
    Main1 --> A["Branch A<br/>Agent 1: Characters"]
    Main1 --> B["Branch B<br/>Agent 2: Map"]
    A --> Main2
    B --> Main2
```

Going back to the kitchen analogy:

- **Every chef gets a photocopy of the exact same latest recipe**, so nobody ends up with an old version.
- Everyone **makes edits on their own copy**, instead of writing all over the same sheet of paper at the same time.
- Every time an edit is done, **a version is saved**, so if something gets ruined, you can roll back to the last delicious version at any time.

So, Swarm makes the work faster, and Git keeps this group of AIs **from turning into a complete mess**. When the two are paired together, they actually become useful.

> I first experienced this in a university class. Back then, I used Git for a project with classmates for the first time, and when everyone finished their respective edits and needed to merge, we often spent a ton of time resolving conflicts. But that time also made me understand how important Git is: it lets us keep track of the project's status at any time, and through version control, allows the project to be built smoothly step by step.

## Actually, the website you are looking at right now runs on Git too

Writing up to this point made me realize that Git isn't far from me at all.

All the files for this blog are hosted on GitHub. Every time I finish writing an article or change some settings, I:

1. `git commit`: Save a version, and jot down what was changed this time.
2. `git push`: Upload the save file to GitHub.
3. Once GitHub receives it, it automatically rebuilds and launches the website.

There's no need to fear breaking things either, because Git can restore files back to the previous save. Previously, I only thought of Git as "commands you have to type to upload a website," but after watching xQc's stream, I truly appreciated why it's so important.

If you are interested in setting up a site, you can check out my previous post [Astro 部落格架站入門](/posts/2026/astro-setup-guide/), which uses Git and GitHub.

## Conclusion

Seeing the game xQc ultimately produced actually turned out pretty decent, which made me admire his perseverance and his ability to turn the whole process into an entertaining stream.

But it also got me thinking: in this era where AI is everywhere, someone who knows nothing about programming and doesn't even know technical terms can build a game with a bunch of AI agents. Even though he burned through tokens like crazy, he once said, "I'm ready to drop 100k USD on this anyway," so clearly he's not short on cash.

Looking at it the other way around, if even people who can't code can achieve this, then for those who do understand tech, AI is like having an entire team at your disposal. The more solid your fundamentals are and the better you know how to direct these AIs, the smoother and faster future development will be.

## References

- [How XQC Is Building Games With AI Without Writing Code（MindStudio）](https://www.mindstudio.ai/blog/xqc-ai-vibe-coding-streamer)
- [OpenAI's Codex chief shows xQc how to put up to 128 AI agents to work on his game（CryptoSlate）](https://cryptoslate.com/openais-codex-chief-shows-xqc-how-to-put-up-to-128-ai-agents-to-work-on-his-game/)
- [Swarm it meaning: xQc's AI words, explained（Ergini）](https://ergini.com/blog/swarm-it-meaning)
- [xQc AI Academy：整理直播片段的學習網站](https://xqc.academy/)

> This is a sharing post written after watching xQc's stream highlights, putting what I understood into as simple terms as possible. If there are any mistakes, please let me know in the comments!
