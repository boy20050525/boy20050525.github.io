---
title: 	Astro 部落格綁網域：從 github.io 換上自己的網址
published: 2026-12-09
description: 網站在 GitHub Pages 上跑起來之後，下一步當然是換上自己的網址！這篇用新手的角度，整理用 Cloudflare 幫 GitHub Pages 設定自訂網域的完整流程，還有我自己搞混過的觀念。
cover: "./img/cloudflare-cover.png"
tags: [Astro, GitHub Pages, Cloudflare]
category: Tech
draft: false
---

## 前言

上一篇把 Astro 部落格推上 GitHub Pages 之後，網站總算能在網路上被看到了。但看著網址列的 `your-username.github.io`，總覺得哪裡怪怪的……

就像我之前說的，我從以前就好想要有一個**真正屬於自己的網站**呀啊啊啊！GitHub 給的網址已經滿足不了我了，我想要一個有自己名字、有代表性的網址。

結果一查才發現，網域其實沒有想像中貴，我的 `.com` 一年大概 11 美金多，換算下來一個月不到一杯飲料，賺爛了！

這篇會帶你走一次完整流程：

1. 先搞懂 GitHub Pages 和 Cloudflare 各自負責什麼
2. 買網域、在 GitHub 填好網域
3. 到 Cloudflare 設定 DNS
4. 開啟 HTTPS，讓網址前面出現小鎖頭
5. 設定時常見的狀況，整理成 Q&A

---

## 先搞懂角色分工：誰負責什麼？

這是我一開始最搞混的地方。我原本以為：「網域在 Cloudflare，那我的網站就是放在 Cloudflare 上吧？」

**其實不是。** 用這篇的做法，分工是這樣的：

```mermaid
flowchart TD
    A["You<br/>git push"] --> B["GitHub repo<br/>stores your source code"]
    B --> C["GitHub Actions<br/>builds the site"]
    C --> D["GitHub Pages<br/>hosts the website (the house)"]
    V["Visitor<br/>types your-domain.com"] --> E["Cloudflare DNS<br/>points the way (the address sign)"]
    E -.-> D
```

- **GitHub**：放你的原始碼，每次 `git push` 後用 GitHub Actions 自動打包網站。
- **GitHub Pages**：真正放網站、把網頁送給訪客的地方。
- **Cloudflare**：管理你的網域。它的 DNS 負責「指路」，告訴瀏覽器「這個網址的網站在 GitHub Pages 那裡」。

:::tip
**網域就像門牌，GitHub Pages 才是房子。**

訪客看到的是你的門牌（`your-domain.com`），但走進去的房子，還是 GitHub Pages 蓋的那一間。所以 `your-domain.com` 和 `your-username.github.io` 打開的是**同一個網站**，只是名字不一樣。
:::

---

## 綁定網域的完整流程

### Step 0：先買一個喜歡的網域

這一步最開心，也最容易猶豫很久（又是選擇困難症發作）。

我是直接在 **Cloudflare** 買的：登入 Cloudflare 後台，找到 **Domain Registration（網域註冊）**，搜尋想要的名字、付款就完成了。好處是網域買在 Cloudflare，DNS 也直接在同一個後台管理，不用再跑去別的地方設定。

如果你的網域是在其他地方買的（例如 GoDaddy、Namecheap），也可以把它加到 Cloudflare 管理，或直接在原本的註冊商設定 DNS，概念完全一樣。

### Step 1：先在 GitHub 填好網域

:::important
**順序很重要：先在 GitHub 填網域，再去設定 DNS。**

如果先設定 DNS、卻還沒在 GitHub 填網域，這段空窗期裡，別人有機會用你的網域架他自己的網站。
:::

1. 到你部落格的 GitHub 倉庫，點上方 **Settings**。
2. 左側選單找到 **Pages**。
3. 在 **Custom domain** 填入你的網域，例如 `your-domain.com`，按 **Save**。

GitHub 這時候會開始檢查 DNS，因為我們還沒設定，所以會顯示檢查失敗，這是正常的，先不用管它。

如果你的網站是用 GitHub Actions 部署的（上一篇的做法），**不需要**另外在專案裡放 `CNAME` 檔案，在設定頁填好就夠了。

### Step 2：到 Cloudflare 設定 DNS

登入 Cloudflare，點進你的網域，左側選 **DNS → Records**，新增下面這些紀錄。

DNS 紀錄就像「路標」，告訴瀏覽器網站在哪裡。我們要新增兩種路標：

**主網域（`your-domain.com`）：新增 4 筆 A 紀錄**（A 紀錄＝直接寫出目的地的門牌號碼）

| Type | Name | Content（IPv4 位址） | Proxy status |
| --- | --- | --- | --- |
| A | `@` | `185.199.108.153` | DNS only（灰色雲朵） |
| A | `@` | `185.199.109.153` | DNS only（灰色雲朵） |
| A | `@` | `185.199.110.153` | DNS only（灰色雲朵） |
| A | `@` | `185.199.111.153` | DNS only（灰色雲朵） |

這 4 個 IP 是 GitHub Pages 的伺服器，`@` 代表主網域本身。

**`www`：新增 1 筆 CNAME 紀錄**（CNAME＝「請看另一個路標」，指向另一個網址）

| Type | Name | Target | Proxy status |
| --- | --- | --- | --- |
| CNAME | `www` | `your-username.github.io` | DNS only（灰色雲朵） |

這樣別人輸入 `www.your-domain.com` 也能連到你的網站。注意 Target 只要填 `your-username.github.io`，**不要**加上倉庫名稱。

:::tip
**橘色雲朵還是灰色雲朵？**

新增紀錄時，旁邊有個雲朵開關，它決定 Cloudflare 要「只指路」還是「站在門口顧店」：

- **灰色（DNS only）**：Cloudflare 只負責指路，訪客直接走到 GitHub Pages。
- **橘色（Proxied）**：Cloudflare 站在網站門口當櫃台，訪客要先經過它，它可以幫忙擋攻擊、加速。

**新手建議用灰色**，最簡單也最不容易出問題。GitHub Pages 本身就有小鎖頭（HTTPS）和全球加速，灰色完全夠用。

我自己是用**橘色**，搭配 Cloudflare 預設的加密模式 **Automatic（自動）**，目前用起來也沒問題。想用橘色的話，記得看一下下面的 Q3、Q4。
:::

### Step 3：等待生效，開啟 HTTPS

1. DNS 設定好之後，**需要等一段時間生效**。通常幾分鐘到一兩個小時，最久可能要 24 小時，先去喝杯飲料吧。
2. 回到 GitHub 的 `Settings → Pages`，看到 DNS 檢查通過，就代表網域接上了。
3. 勾選 **Enforce HTTPS**，強制所有訪客都用 `https://` 連線。這個選項要等 GitHub 幫你辦好網站的「身分證」（HTTPS 憑證）才能勾，一樣最久可能要 24 小時；一直勾不了的話，看下面的 Q3。
4. 打開 `https://your-domain.com`，看到你的網站、網址前面有小鎖頭，就大功告成！

### Step 4：記得改網站的網址設定

網域換了，主題設定檔裡的網站網址也要跟著改。以我的 Twilight 主題為例，在設定檔裡找到：

```yaml
site:
    siteURL: "https://your-domain.com/"
```

改成你的網域，再 commit、push 一次。這個設定會影響 RSS、Sitemap、分享連結等等，沒改的話，有些連結還是會指向舊的 `github.io` 網址。

---

## 綁網域常見問題 Q&A

### Q1：網域在 Cloudflare，網站是不是就放在 Cloudflare？

**不是。** 這就是我一開始搞混好久的地方。Cloudflare 其實有兩種完全不同的角色：

- **Cloudflare DNS**：只管網域、幫你指路（這篇用的就是這個）
- **Cloudflare Pages**：直接幫你打包、放網站，是 GitHub Pages 的替代品

所以「用 Cloudflare」不等於「部署在 Cloudflare」，要看你用的是哪一個服務。照這篇的做法，網站還是放在 GitHub Pages。

### Q2：改了東西推上去，網頁怎麼還是舊的？

這個我真的遇過，改完設定推上去，打開網站卻好像什麼都沒變，還以為部署失敗。

**原因：** 瀏覽器會暫存舊的網頁，DNS 剛改完也可能還沒完全生效。

**解法：** 先到 GitHub 的 **Actions** 分頁，確認最新一次部署是綠色勾勾，再用**無痕視窗**打開網站確認。無痕視窗不會用到舊的暫存，看到的才是最新的樣子。

### Q3：Enforce HTTPS 一直是灰的，不能勾怎麼辦？

先講兩個名詞：

- **HTTPS（小鎖頭）**：網址前面的小鎖頭，代表連線有加密，別人偷看不到。
- **憑證**：網站要有小鎖頭，得先有一張「**身分證**」，證明「我真的是 `your-domain.com`」。GitHub Pages 會免費幫你辦這張身分證。

**Enforce HTTPS** 就是「強制大家都走有小鎖頭的路」。但要開它，GitHub 得先把身分證辦好；而辦之前，GitHub 會先確認「這個網域真的指向我」。

所以它不能勾，通常是這兩個原因：

1. **DNS 還沒生效**：路還沒指好，GitHub 查不到你。**等一等就好**，最久可能要 24 小時。
2. **開了橘色雲朵**：Cloudflare 站在門口，GitHub 一查，發現網域指向的是 Cloudflare 不是自己，就不敢幫你辦身分證。**先改成灰色**，等身分證辦好、勾完 Enforce HTTPS，想用橘色再改回來。

### Q4：開了橘色雲朵，網站出現「重新導向次數過多」？

開橘色雲朵時，訪客的連線會變成兩段：

```mermaid
sequenceDiagram
    participant V as Visitor
    participant CF as Cloudflare
    participant GH as GitHub Pages
    V->>CF: (1) HTTPS
    CF->>GH: (2) Encrypted or not? Depends on SSL/TLS mode
```

Cloudflare 有個「加密模式」設定，決定**第 2 段要不要加密**：

- `Flexible`：第 2 段**不加密**。
- `Full (strict)`：第 2 段**也加密**，而且會確認對方的身分證，最安全。

問題出在 `Flexible`：Cloudflare 用沒加密的方式去敲 GitHub 的門，GitHub 說「我們規定要加密，請重來」，把它趕回去；Cloudflare 又用沒加密的方式敲門，又被趕回去……兩邊**一直互踢皮球**，瀏覽器等到放棄，就顯示 `ERR_TOO_MANY_REDIRECTS`（重新導向次數過多）。

```mermaid
sequenceDiagram
    participant CF as Cloudflare
    participant GH as GitHub Pages
    loop Forever (Flexible mode)
        CF->>GH: Knocks with HTTP
        GH-->>CF: HTTPS only, try again!
    end
```

**解法：** 到 Cloudflare 的 `SSL/TLS → Overview`，把加密模式改成 `Full (strict)`。

新版 Cloudflare 的加密模式預設是 **Automatic（自動）**，它會自己替你選最安全的模式，通常就不會遇到這個問題。我自己就是用 Automatic。如果你的帳號比較舊，或曾經手動改成 Flexible，才需要特別注意。

### Q5：可以設定 `*.your-domain.com` 一次搞定所有子網域嗎？

**不要。** GitHub 官方特別提醒，這種萬用字元紀錄會讓別人有機會用你的子網域架他自己的網站，就算你驗證過網域也一樣有風險。用多少子網域，就設定多少筆紀錄就好。

---

## 那 Cloudflare Pages 呢？

查資料的過程中，我發現很多人會直接把網站搬到 **Cloudflare Pages**，讓 Cloudflare 同時負責打包和放網站。它有幾個吸引我的地方：

- **免費方案就能用私人倉庫**：GitHub Pages 的免費方案只能用公開倉庫，所以我的草稿只要一 push，大家就看得到。
- **每個分支都有預覽網址**：開新分支測試功能時，會自動產生一個獨立網址，不會影響正式網站。
- **網域、DNS、網站全部在同一個後台**。

不過我**目前還沒有搬**。GitHub Pages 對現在的我來說已經很夠用了。如果哪天真的搬過去，再寫一篇跟大家分享實際的過程！

---

## 結語

從 `your-username.github.io` 到真正屬於自己的網址，整個過程其實就三件事：**買網域、在 GitHub 填網域、在 Cloudflare 指路**。

最難的其實不是設定，而是搞懂「門牌」和「房子」的差別。觀念通了之後，後面看 DNS、看部署紀錄、排除問題都會清楚很多。

當我第一次在網址列打上自己的網域、看到網站真的跑出來的那一刻，心裡真的有點小激動！如果你也正在幫自己的網站找一個名字，或是設定時卡住了，歡迎在下面留言跟我分享～