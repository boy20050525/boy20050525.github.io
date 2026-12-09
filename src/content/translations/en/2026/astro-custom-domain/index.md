---
title: 'Astro Blog Domain Binding: Switch from github.io to Your Own Custom Domain'
published: 2026-12-09T00:00:00.000Z
description: >-
  Once your website is running on GitHub Pages, the next step is of course to
  switch to your own domain! From a beginner's perspective, this article
  outlines the complete process of using Cloudflare to set up a custom domain
  for GitHub Pages, along with the concepts that used to confuse me.
cover: ../../../../posts/2026/astro-custom-domain/img/cloudflare-cover.png
tags:
  - Astro
  - GitHub Pages
  - Cloudflare
category: Tech
draft: false
lang: en
---
<!-- 此檔由 scripts/translate-posts.mjs 自動產生，請修改原文：src/content/posts/2026/astro-custom-domain/index.md -->

## Preface

After pushing the Astro blog to GitHub Pages in the previous post, the site could finally be seen on the internet. But looking at `your-username.github.io` in the address bar, something still felt a bit off...

As I mentioned before, I've wanted a **truly my-own website** for the longest time! The URL given by GitHub just couldn't satisfy me anymore; I wanted a domain with my own name and identity.

It turns out, after looking into it, domains aren't as expensive as I thought. My `.com` costs a little over 11 USD a year, which translates to less than the price of a single drink per month—what a steal!

This post will walk you through the complete process:

1. Understand what GitHub Pages and Cloudflare are each responsible for
2. Buy a domain and fill it in on GitHub
3. Set up DNS on Cloudflare
4. Enable HTTPS so a little padlock appears in front of the URL
5. Common setup issues, organized into a Q&A

---

## Understand the Division of Labor: Who Does What?

This was the part that confused me the most at first. I originally thought: "If the domain is on Cloudflare, does that mean my website is hosted on Cloudflare?"

**Actually, no.** Following the approach in this post, the division of labor works like this:

```mermaid
flowchart TD
    A["You<br/>git push"] --> B["GitHub repo<br/>stores your source code"]
    B --> C["GitHub Actions<br/>builds the site"]
    C --> D["GitHub Pages<br/>hosts the website (the house)"]
    V["Visitor<br/>types your-domain.com"] --> E["Cloudflare DNS<br/>points the way (the address sign)"]
    E -.-> D
```

- **GitHub**: Stores your source code, and automatically builds the site using GitHub Actions after every `git push`.
- **GitHub Pages**: The place that actually hosts the site and serves the web pages to visitors.
- **Cloudflare**: Manages your domain. Its DNS acts as the "guide," telling the browser "the website for this address is over at GitHub Pages."

:::tip
**The domain is like a house number, while GitHub Pages is the house.**

Visitors see your house number (`your-domain.com`), but the house they walk into is still the one built by GitHub Pages. Therefore, `your-domain.com` and `your-username.github.io` open **the exact same website**, just with different names.
:::

---

## The Complete Domain Binding Process

### Step 0: Buy a Domain You Like

This step is the most fun, but also the easiest to hesitate on for a long time (decision paralysis strikes again).

I bought mine directly on **Cloudflare**: log in to the Cloudflare dashboard, find **Domain Registration**, search for the name you want, and complete the payment. The advantage is that since the domain is bought on Cloudflare, the DNS is managed right in the same dashboard without needing to jump to another place for settings.

If you bought your domain elsewhere (like GoDaddy or Namecheap), you can also add it to Cloudflare for management, or configure DNS directly at your original registrar; the concept is identical.

### Step 1: Enter the Domain on GitHub First

:::important
**Order matters: enter the domain on GitHub first, then configure the DNS.**

If you set up the DNS first without entering the domain on GitHub yet, during that gap period, someone else has the opportunity to use your domain to set up their own website.
:::

1. Go to your blog's GitHub repository, and click **Settings** at the top.
2. Find **Pages** in the left menu.
3. Under **Custom domain**, enter your domain, for example `your-domain.com`, and click **Save**.

GitHub will start checking the DNS at this point. Since we haven't configured it yet, it will show a check failure, which is normal—just ignore it for now.

If your site is deployed using GitHub Actions (the method from the previous post), you **do not** need to put a `CNAME` file in the project separately; filling it out in the settings page is enough.

### Step 2: Configure DNS on Cloudflare

Log in to Cloudflare, click into your domain, select **DNS → Records** on the left, and add the following records.

DNS records are like "road signs" telling the browser where the website is. We need to add two types of road signs:

**Apex Domain (`your-domain.com`): Add 4 A Records** (A Record = directly write out the destination's house number)

| Type | Name | Content (IPv4 Address) | Proxy status |
| --- | --- | --- | --- |
| A | `@` | `185.199.108.153` | DNS only (gray cloud) |
| A | `@` | `185.199.109.153` | DNS only (gray cloud) |
| A | `@` | `185.199.110.153` | DNS only (gray cloud) |
| A | `@` | `185.199.111.153` | DNS only (gray cloud) |

These 4 IPs are the servers for GitHub Pages, and `@` represents the apex domain itself.

**`www`: Add 1 CNAME Record** (CNAME = "please look at another road sign", pointing to another URL)

| Type | Name | Target | Proxy status |
| --- | --- | --- | --- |
| CNAME | `www` | `your-username.github.io` | DNS only (gray cloud) |

This way, when others type `www.your-domain.com`, they can also connect to your site. Note that Target only needs to be filled with `your-username.github.io`, **without** adding the repository name.

:::tip
**Orange cloud or gray cloud?**

When adding a record, there is a cloud switch next to it that decides whether Cloudflare should "just point the way" or "stand at the door and mind the store":

- **Gray (DNS only)**: Cloudflare only points the way, and visitors walk directly to GitHub Pages.
- **Orange (Proxied)**: Cloudflare stands at the front desk of the website; visitors must pass through it first, and it can help block attacks and accelerate traffic.

**Beginners are recommended to use gray**, which is the simplest and least prone to issues. GitHub Pages itself has a padlock (HTTPS) and global CDN acceleration, so gray is completely sufficient.

I personally use **orange**, paired with Cloudflare's default encryption mode **Automatic**, and it has been working fine so far. If you want to use orange, remember to check Q3 and Q4 below.
:::

### Step 3: Wait for Propagation and Enable HTTPS

1. After the DNS is configured, **it takes some time to propagate**. Usually from a few minutes to an hour or two, taking up to 24 hours at most. Go grab a drink first.
2. Return to `Settings → Pages` on GitHub. Seeing that the DNS check has passed means the domain is successfully connected.
3. Check **Enforce HTTPS** to force all visitors to connect via `https://`. This option requires waiting for GitHub to issue your site's "ID card" (HTTPS certificate). Again, this can take up to 24 hours at most. If you keep failing to check it, refer to Q3 below.
4. Open `https://your-domain.com`, and seeing your site with a little padlock in front of the URL means mission accomplished!

### Step 4: Remember to Update Your Site's URL Settings

With the domain changed, the site URL in your theme configuration file needs to be updated accordingly. Taking my Twilight theme as an example, find this in the config file:

```yaml
site:
    siteURL: "https://your-domain.com/"
```

Change it to your domain, then commit and push once more. This setting affects RSS, sitemaps, sharing links, and so on. If you don't change it, some links will still point to the old `github.io` URL.

---

## Domain Binding FAQ Q&A

### Q1: The domain is on Cloudflare, does that mean the website is hosted on Cloudflare?

**No.** This is the part that had me confused for a long time at first. Cloudflare actually has two completely different roles:

- **Cloudflare DNS**: Only manages the domain and helps point the way (what this post uses)
- **Cloudflare Pages**: Directly builds and hosts your website, acting as an alternative to GitHub Pages

Therefore, "using Cloudflare" does not equal "deploying on Cloudflare"—it depends on which service you are using. Following this post, the website is still hosted on GitHub Pages.

### Q2: I pushed changes, but why is the webpage still the old version?

I actually experienced this. After finishing the settings and pushing, opening the website looked like nothing had changed, and I thought the deployment failed.

**Cause:** The browser caches old webpages, and the DNS might not have fully propagated right after changing it.

**Solution:** First go to the **Actions** tab on GitHub to confirm that the latest deployment has a green checkmark, then open the website using an **Incognito window** to check. Incognito windows won't use old cached data, so what you see will be the newest version.

### Q3: Enforce HTTPS is always gray and can't be checked, what should I do?

Let's talk about two terms first:

- **HTTPS (Padlock)**: The little padlock in front of the URL, meaning the connection is encrypted so others can't snoop.
- **Certificate**: To have a padlock, a website needs an "ID card" proving "I really am `your-domain.com`." GitHub Pages will issue this ID card for you for free.

**Enforce HTTPS** means "forcing everyone to take the path with the padlock." But to enable it, GitHub must first get the ID card ready; and before doing so, GitHub will first verify that "this domain truly points to me."

So if it can't be checked, it's usually due to one of these two reasons:

1. **DNS hasn't propagated yet**: The path hasn't been pointed correctly yet, and GitHub can't query you. **Just wait a while**, up to 24 hours at most.
2. **Orange cloud is enabled**: Cloudflare is standing at the door. When GitHub checks, it finds that the domain points to Cloudflare instead of itself, so it doesn't dare issue the ID card for you. **Switch to gray first**, wait for the ID card to be issued and Enforce HTTPS to be checked, and then switch back to orange if you want.

### Q4: After enabling the orange cloud, the site shows "Too many redirects"?

When the orange cloud is enabled, visitor connections are split into two legs:

```mermaid
sequenceDiagram
    participant V as Visitor
    participant CF as Cloudflare
    participant GH as GitHub Pages
    V->>CF: (1) HTTPS
    CF->>GH: (2) Encrypted or not? Depends on SSL/TLS mode
```

Cloudflare has an "Encryption Mode" setting that decides **whether the 2nd leg should be encrypted**:

- `Flexible`: The 2nd leg is **not encrypted**.
- `Full (strict)`: The 2nd leg is **also encrypted**, and verifies the other party's ID card—the most secure.

The problem lies in `Flexible`: Cloudflare knocks on GitHub's door unencrypted, GitHub says "our rules require encryption, please start over" and shoos it away; Cloudflare knocks again unencrypted, and gets shooed away again... The two sides **keep kicking the ball back and forth** until the browser gives up waiting, displaying `ERR_TOO_MANY_REDIRECTS` (Too many redirects).

```mermaid
sequenceDiagram
    participant CF as Cloudflare
    participant GH as GitHub Pages
    loop Forever (Flexible mode)
        CF->>GH: Knocks with HTTP
        GH-->>CF: HTTPS only, try again!
    end
```

**Solution:** Go to `SSL/TLS → Overview` in Cloudflare and change the encryption mode to `Full (strict)`.

The new version of Cloudflare defaults its encryption mode to **Automatic**, which will choose the most secure mode for you and usually avoids this problem. I use Automatic myself. If your account is older or you manually changed it to Flexible before, you need to pay special attention to this.

### Q5: Can I set `*.your-domain.com` to handle all subdomains at once?

**Don't.** GitHub officially warns that such wildcard records give others an opportunity to use your subdomains to host their own websites, even if you have verified your domain. Just set up as many records as the number of subdomains you actually use.

---

## What About Cloudflare Pages?

During my research, I found that many people directly migrate their websites to **Cloudflare Pages**, letting Cloudflare handle both building and hosting. It has a few appealing points:

- **Free tier supports private repositories**: The free tier of GitHub Pages only supports public repositories, so the moment I push a draft, everyone can see it.
- **Preview URLs for every branch**: When opening a new branch to test features, an independent URL is automatically generated without affecting the official site.
- **Domain, DNS, and website all in the same dashboard**.

However, I **haven't migrated yet**. GitHub Pages is already more than enough for me right now. If I ever do migrate over, I'll write another post to share the actual process!

---

## Conclusion

From `your-username.github.io` to finally having your own domain, the whole process really comes down to three things: **buy a domain, enter the domain on GitHub, point the way on Cloudflare**.

The hardest part isn't the configuration, but understanding the difference between a "house number" and a "house." Once the concept clicks, looking at DNS, deployment logs, and troubleshooting later on becomes much clearer.

The moment I typed my own domain into the address bar for the first time and saw the website actually pop up, I felt a little surge of excitement! If you are also looking for a name for your website, or got stuck during setup, feel free to leave a comment below and share with me~
