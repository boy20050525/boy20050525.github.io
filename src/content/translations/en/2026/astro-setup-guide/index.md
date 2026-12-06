---
title: >-
  Getting Started with Astro Blog Building: A Beginner's Real Pitfall-Avoiding
  Record from Scratch to Automated Deployment
published: 2026-12-06T00:00:00.000Z
description: >-
  Why did indecisive me ultimately choose Astro? From a beginner's perspective,
  this article covers installation, applying themes, and automated deployment,
  summarizing all the actual pitfalls I encountered along the way.
cover: ../../../../posts/2026/astro-setup-guide/img/astro-cover.png
tags:
  - Astro
category: Tech
draft: false
lang: en
---
<!-- 此檔由 scripts/translate-posts.mjs 自動產生，請修改原文：src/content/posts/2026/astro-setup-guide/index.md -->

## Introduction

For me, having my own website is like having a digital business card on the internet. Whether you want to share things with others, look back at what technologies you've learned, or simply record the little things in life, it's super useful.

Plus, building a website is genuinely rewarding: you change a line of settings, save the file, and the webpage updates immediately. That feeling of "I made this!" is why I started building sites in the first place!

This post takes a beginner's perspective to walk you through it from scratch:

1. What Astro is and why I ultimately chose it
2. How to create your first website on your own computer
3. How to automatically deploy your website live
4. The actual pitfalls I ran into (hopefully you won't have to experience them)

---

## What is Astro? Why is it great for writing a blog?

### Why I chose Astro

For someone who struggles with making choices, just picking a site-building tool took me forever. I looked at Hexo and Hugo, and even saw people using Next.js, but I ended up choosing Astro.

The reason is simple: Astro has been getting more and more popular over the years, and there are tons of ready-made themes in the community that you can just apply. For a beginner, standing on the shoulders of giants makes the learning curve way faster.

### What actually is Astro?

Simply put, **Astro is a tool built specifically for "content-heavy websites,"** like blogs, technical documentation, and personal portfolios.

Its biggest feature is: **it doesn't ship a bunch of unnecessary JavaScript to the browser by default**. When writing posts normally, you just write Markdown (`.md` files), and during the build process, Astro turns each page into lightweight HTML and CSS. The browser gets it and can display it immediately, which is why the web pages load extremely fast.

### Why it's especially great for blogging

- **Your posts entirely belong to you**: All articles are Markdown files inside `src/content/posts/`, not tied to any platform. If you ever want to change themes or even frameworks, you just move the whole article folder over.
- **Loads fast, Google loves it**: Pure static HTML is very easy for search engines to index, and it won't lag when opened on mobile phones.
- **Almost free, requires very little maintenance**: No backend or database to manage, and way fewer attack vectors. Combined with free static site hosting, you basically only pay for your domain name.
- **Customize however you want**: You can directly apply a community theme at the start (I use **Twilight**), and then slowly tweak it as your own site—change color schemes, modify languages, or even connect other services.

:::tip
I've always felt that Astro is like a raw concrete shell built for you by someone else: the structure is all there, and you're just responsible for decorating and putting your favorite furniture inside!
:::

---

## Building your first Astro site

### Step 1: Install the tools first

Before getting your hands dirty, prepare these four things on your computer:

1. **Node.js (choose the LTS long-term support version)**: Required to run Astro and `npm` commands.
2. **Git**: Used for version control and pushing code to GitHub.
3. **VS Code**: Where you'll write articles and edit configuration files.
4. **GitHub account**: Where your blog source code lives, and what handles automatic deployment later.

### Step 2: Create a project using a theme and run it locally

1. Go to the GitHub page of your favorite Astro theme (I use [Twilight](https://github.com/Spr-Aachen/Twilight)), click **Use this template** in the top right corner, and copy it to your own GitHub account.
2. Download it to your computer and open it with VS Code:

   ```bash
   git clone https://github.com/your-username/repo-name.git
   cd your-repo-name
   ```

3. Install the packages required by the project:

   ```bash
   npm install
   ```

4. Start the local development server:

   ```bash
   npm run dev
   ```

5. Open the URL shown in the terminal (usually `http://localhost:4321`). Seeing the theme's homepage means you've succeeded!

### Step 3: Figure out how to organize your articles

When you first start writing, it's easy to dump all your posts into the same folder. But once articles have images, it immediately turns into a mess. I recommend using this structure from your very first post:

```text
src/content/posts/
└── 2026/
    ├── quick-note.md               # 純文字短文，直接放一個 .md
    └── hello-world/                # 有圖片的文章，開一個獨立資料夾
        ├── index.md                # 文章本體（網址會自動省略 index）
        └── img/                    # 這篇文章專屬的圖片
            ├── cover.webp
            └── screenshot.png
```

Organizing folders by year and giving image-heavy posts their own folders means you won't worry about not finding things later as articles multiply.

### Step 4: Push to GitHub, build the habit of "small commits, staged pushes"

Once you have everything organized, push it to GitHub:

```bash
git add .
git commit -m "chore: initialize Astro blog"
git push
```

:::tip
**Small commits, staged pushes**

`git commit` is like saving on your computer; if you break something, you can roll back anytime. `git push`, on the other hand, pushes these saves to the cloud all at once while triggering automatic deployment. The benefit of separating them is that your modification history stays clean, and you don't trigger a rebuild of the website every time you fix a single typo.
:::

### Step 5: Get your website deployed and live automatically

Running the site on your computer isn't enough; you need to let others see it too. I use **GitHub Pages**, and specifically "automatic deployment": every time you `git push`, GitHub automatically builds and updates the website for you without any manual uploading.

1. **Make sure the theme includes deployment settings**: Many themes already prepare the GitHub Actions configuration file inside the `.github/workflows/` folder, so if they do, you don't have to write it yourself.
2. **Turn on GitHub Pages**: Go to your GitHub repository's **Settings → Pages**, and set **Source** to **GitHub Actions**.
3. **Try pushing once**: Go to the **Actions** tab at the top of the repository, and you'll see the deployment running. Once it turns into a green checkmark, the website is live at `your-username.github.io` (or `your-username.github.io/repo-name`).
4. **Remember to update the site URL settings**: The theme configuration file usually has a website URL field (like `siteURL`), which needs to be changed to your actual URL, or some links might break.

#### Want to use your own domain?

`your-username.github.io` works fine, but having your own domain still feels a bit more authentic. I will explain in detail how to bind GitHub Pages to a domain managed by Cloudflare in the next post!

---

## Pitfalls I actually ran into

### 1. YAML colons must be followed by a space

The theme configuration file is in YAML format. I once wrote the settings like this:

```yaml
provider:twikoo
```

As a result, the website refused to run, and a massive error message popped up. The reason was simply **missing a space after the colon**. The correct way to write it is:

```yaml
provider: twikoo
```

YAML is picky. Pay attention to three things when writing: put a space after colons, use spaces for indentation only (no Tabs), and align settings at the same level. If VS Code highlights a line in red, check that line first and you'll be right.

### 2. The settings changed, but the webpage didn't

I changed the theme color in the configuration file, but the webpage at `npm run dev` didn't change at all, and I thought I modified the wrong place. There are two reasons:

1. **Some configuration files are only read at startup**: After making changes, you have to press `Ctrl+C` in the terminal to stop it, and then run `npm run dev` again.
2. **The browser remembered my previous choice**: The theme has a color adjustment feature; since I had adjusted the colors myself, the browser kept using my version regardless of the config file's default value.

Solution: **After changing the settings, restart the dev server, and view it in an incognito window**. What you see in an incognito window is what a new visitor will see the first time they open the site.

### 3. Take a look at `git status` before `git add .`

`git add .` adds all modified files. I once almost accidentally committed temporary test files along with everything else. Now my habit is:

```bash
git status   # 先看看這次會加進去哪些檔案
git add .
git commit -m "..."
```

Taking two seconds to look can save you a lot of trouble.

### 4. In a public repo, drafts are public too

The free tier of GitHub Pages requires the repo to be public. This means: even if an article is set to `draft: true` and isn't visible on the website, **as long as it's pushed, anyone can see the source files on GitHub**.

Therefore, I wait until unfinished articles are completely written before pushing them. Additionally, things like API keys and passwords **should never be written into the repo**.

---

## Conclusion

From knowing nothing and hesitating for a long time over which site-building tool to choose, to now having the site actually live and bound to my own domain, looking back, every step wasn't actually difficult—it's just that doing it for the first time gets you stuck on a lot of small things.

The next post will share with you: how to buy your own domain on Cloudflare and connect it live, so people can truly see your site via your own web address!

I hope this post saves you a few headaches. If you're also building a site with Astro, or got stuck following along, feel free to leave a comment below and let me know!
