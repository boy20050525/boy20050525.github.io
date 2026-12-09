---
title: >-
  Astro Blog Setup Guide: A Beginner's Real-World Trial-and-Error Journey from
  Scratch to Automated Deployment
published: 2026-12-06T00:00:00.000Z
description: >-
  Why did indecisive me ultimately choose Astro? From a beginner's perspective,
  this article covers installation, applying themes, and automated deployment,
  sharing all the pitfalls I actually encountered.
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

And building a website is genuinely rewarding: change a line of settings, save, and the webpage changes immediately. That feeling of "I made this" is why I started building sites in the first place!

This post will take you from scratch from a beginner's perspective:

1. What Astro is and why I ultimately chose it
2. How to create your first website on your own computer
3. How to automatically deploy your website live
4. The pitfalls I actually fell into (hopefully you won't have to go through them again)

---

## What is Astro? Why is it great for writing a blog?

### Why I chose Astro

For someone who is indecisive, picking a site-building tool stalled me for a long time. I looked at Hexo and Hugo, and even saw people using Next.js, but I ultimately chose Astro.

The reason is simple: Astro has become increasingly popular over the years, and there are tons of ready-made themes in the community that you can apply directly. For beginners, being able to stand on the shoulders of giants makes the learning curve so much faster.

### What on earth is Astro?

Simply put, **Astro is a tool specifically built for "content-driven websites"**, such as blogs, technical documentation, and personal portfolios.

Its biggest feature is: **by default, it doesn't dump a bunch of unnecessary JavaScript onto the browser**. When writing articles, you just write Markdown (`.md` files), and during the build process, Astro turns every page into lightweight HTML and CSS. The browser can display it directly upon receipt, which makes the web pages load extremely fast.

### Why it's especially great for blogging

- **Your articles are entirely yours**: All articles are Markdown files placed inside `src/content/posts/`, not tied to any platform. If you ever want to change themes or even frameworks, you just move the entire article folder over.
- **Loads fast, and Google loves it**: Pure static HTML is easily indexed by search engines, and it won't lag when opened on mobile phones.
- **Almost free, requires very little maintenance**: No backend, no database to look after, vastly reducing vulnerability points. Combined with free static site hosting, you basically only pay for the domain name.
- **Modify it however you like**: You can directly apply a community theme at the start (I use **Twilight**), and then slowly tweak it as your own site, changing color schemes, modifying languages, or even integrating other services.

:::tip
I've always felt that Astro is like a raw concrete house built for you by someone else: the structure is all there, and you're just responsible for decorating and placing your favorite furniture in it!
:::

---

## Building Your First Astro Website

### Step 1: Get your tools ready

Before getting your hands dirty, prepare these four things on your computer:

1. **Node.js (Choose the LTS Long-Term Support version)**: Required for running Astro and `npm` commands.
2. **Git**: Used for version control, and also the tool to push code to GitHub.
3. **VS Code**: Where you write articles and edit configuration files.
4. **GitHub Account**: Where your blog source code lives, and what handles automatic deployment later.

### Step 2: Create a project using a theme and run it locally

1. Go to the GitHub page of an Astro theme you like (I use [Twilight](https://github.com/Spr-Aachen/Twilight)), click **Use this template** in the top right corner, and copy it to your own GitHub account.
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

5. Open the URL displayed in the terminal (usually `http://localhost:4321`), and seeing the theme's homepage means you've succeeded!

### Step 3: Plan how to organize your articles

When you first start writing, it's easy to dump all your articles into the same folder. But once articles have images, it immediately turns into a mess. I recommend using this structure right from your first post:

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

Organizing folders by year and giving articles with images their own folders ensures you won't struggle to find things as the number of articles grows.

### Step 4: Push to GitHub, build the habit of "small commits, staged pushes"

After organizing everything, push it to GitHub:

```bash
git add .
git commit -m "chore: initialize Astro blog"
git push
```

:::tip
**Small commits, staged pushes**

`git commit` is like saving on your computer; if you break something, you can roll back at any time. `git push`, on the other hand, pushes these saves to the cloud all at once while triggering automatic deployment. The benefit of separating them is: your modification history stays clean, and you won't trigger a full website rebuild every time you fix a single typo.
:::

### Step 5: Make your website automatically deploy live

Running the website on your computer isn't enough; you need to let others see it too. I use **GitHub Pages**, specifically with "automatic deployment": every time you `git push`, GitHub automatically builds and updates your website for you without any manual uploading.

1. **Make sure the theme includes deployment settings**: Many themes already prepare the GitHub Actions configuration file inside the `.github/workflows/` folder, and if they do, you don't need to write one yourself.
2. **Turn on GitHub Pages**: Go to your GitHub repository's **Settings → Pages**, and set **Source** to **GitHub Actions**.
3. **Try pushing once**: Go to the **Actions** tab at the top of your repository and you'll see the deployment running. Once it turns into a green checkmark, your website is live at the URL `your-username.github.io` (or `your-username.github.io/repo-name`).
4. **Remember to change the website URL setting**: The theme's configuration file usually has a website URL field (like `siteURL`), which needs to be changed to your actual URL, or some links might break.

#### Want to use your own domain?

`your-username.github.io` works, but having your own domain still feels better. To see how to bind GitHub Pages to a Cloudflare domain, check out [this post](/posts/2026/astro-custom-domain/)!

---

## Pitfalls I Actually Fell Into

### 1. There must be a space after the YAML colon

The theme's configuration file uses the YAML format. Once, I wrote a setting like this:

```yaml
provider:twikoo
```

As a result, the website failed to run entirely, spitting out a massive block of error messages. The reason was simply **missing a space after the colon**. The correct way to write it is:

```yaml
provider: twikoo
```

YAML is picky. Keep three things in mind when writing: there must be a space after colons, use spaces for indentation only (no tabs), and settings at the same level must be aligned. If VS Code highlights a line in red, check that line first and you'll be right.

### 2. Changed the settings, but the webpage didn't change

I changed the theme color in the configuration file, but the webpage at `npm run dev` didn't change at all, and I thought I had edited the wrong place. There are two reasons for this:

1. **Some configuration files are only read at startup**: After making changes, you need to press `Ctrl+C` in the terminal to stop it, and then run `npm run dev` again.
2. **The browser remembered my previous choice**: The theme has a color adjustment feature. Since I adjusted the colors myself, the browser kept using my adjustments regardless of the config file's defaults.

The fix: **After changing settings, restart the dev server, and view it in an incognito window**. What you see in an incognito window is what a brand new visitor experiences the first time they open the site.

### 3. Take a look at `git status` before `git add .`

`git add .` adds all modified files. Once, I almost committed test temporary files along with my work. My habit now is:

```bash
git status   # 先看看這次會加進去哪些檔案
git add .
git commit -m "..."
```

Spending two seconds to take a look can save you a lot of trouble.

### 4. In a public repo, drafts are public too

The free plan for GitHub Pages requires repositories to be public. This means that even if an article has `draft: true` set so it isn't visible on the site, **as long as it's pushed, anyone can see the source file on GitHub**.

Therefore, I wait until unfinished articles are completely written before pushing them. Additionally, things like API keys and passwords **must never be written into the repo**.

---

## Conclusion

From knowing nothing and hesitating for a long time over which site-building tool to choose, to now having the site actually live and bound to my own domain, looking back, every step wasn't actually difficult; it's just that doing it for the first time gets you stuck on a lot of small details.

If you want to know how to buy your own domain on Cloudflare and bind it to GitHub Pages so people can see your site using your actual URL, check out the [next post](/posts/2026/astro-custom-domain/)!

I hope this post helps you dodge a few pitfalls. If you are also building a site with Astro, or got stuck following along, feel free to leave a comment below and let me know!
