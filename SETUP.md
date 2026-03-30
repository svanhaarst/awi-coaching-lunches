# AWI Women Coaching Lunches — Google Sheet & deployment

This signup page is a static site (`index.html` + CSS + JS). **Google Sheets is the source of truth** via a small **Google Apps Script** Web App that reads and appends rows.

---

## 0. Paste the script correctly (avoid “Unexpected token `<`”)

In Google Apps Script, **only** paste the contents of **`google-apps-script/Code.gs`**. The first line must be `/**` or `var`, **not** `<!DOCTYPE` or `<html>`. If you paste `index.html`, Markdown, or rich text from a browser, you will get a syntax error. Use **`google-apps-script/PASTE-INSTRUCTIONS.txt`** for a short checklist.

---

## 1. Create the spreadsheet

1. In Google Drive, create a new **Google Sheet** (any title is fine).
2. Open **Extensions → Apps Script**.
3. Delete any code in `Code.gs` and paste the contents of **`google-apps-script/Code.gs`** from this project.
4. Click **Save** (disk icon).

---

## 2. Create the `Signups` tab (one-time)

1. In the Apps Script editor, select the function **`setupSheet`** in the toolbar dropdown, then click **Run**.
2. When prompted, **Review permissions** and allow the script to access the spreadsheet.
3. Switch back to your Sheet: you should see a tab named **`Signups`** with headers: `Timestamp`, `Name`, `Email`, `SessionId`. (The web form only collects name; the Email column stays empty unless you add email via another process.)

If you already have data, don’t run `setupSheet` again (it clears the sheet). Instead, add a sheet named `Signups` with that header row manually.

---

## 3. Deploy the Web App

1. In Apps Script, click **Deploy → New deployment**.
2. Click the gear next to **Select type**, choose **Web app**.
3. Set:
   - **Description**: e.g. `AWI signups v1`
   - **Execute as**: **Me**
   - **Who has access**: **Anyone**  
     (Required so the public page can load counts and submit signups without login.)
4. Click **Deploy**, authorize if asked, then **Copy** the **Web app URL** (it looks like `https://script.google.com/macros/s/.../exec`).

---

## 4. Connect the website

1. Open **`js/config.js`** in this project.
2. Set **`WEB_APP_URL`** to the URL you copied (replace `PASTE_YOUR_WEB_APP_URL_HERE`).
3. Keep **`MAX_SLOTS`** (5) and **`SESSIONS`** in sync with **`google-apps-script/Code.gs`** (`MAX_PER_SESSION` and `VALID_SESSION_IDS`).

After you change the Apps Script code, use **Deploy → Manage deployments → Edit** (pencil) → **New version** → **Deploy** so the live URL picks up changes.

---

## 5. Host or open the static files

The page uses `fetch()` to your Web App; open the site over **http(s)**, not as a raw `file://` URL (browsers may block requests).

**Easy options:**

- **VS Code / Cursor**: use a “Live Server” style extension, or run a static server in the project folder.
- **Node**: `npx --yes serve .` then open the URL shown in the terminal.
- **Python**: `python -m http.server 8080` then visit `http://localhost:8080`.

For production, upload the folder to **GitHub Pages**, **Netlify**, **Azure Static Web Apps**, or any static host. No build step is required.

### Get a working public `https://` URL (split setup is fine)

Your **Google Sheet + Apps Script** URL stays in **`js/config.js`** as `WEB_APP_URL`. That does not need to match where the **HTML** lives. You only need a host that serves your **static files** as a real website.

**Before you upload:** confirm **`js/config.js`** has your live Web App URL (ends with `/exec`) and save.

**Option A — Netlify Drop (fastest, no Git required)**

1. Zip your project folder (must include `index.html`, `css/`, `js/`, `assets/` at the root of the zip — not a folder-inside-folder unless you know what you’re doing).
2. Go to **[https://app.netlify.com/drop](https://app.netlify.com/drop)** (you may need a free Netlify account).
3. Drag the zip (or the unzipped folder) onto the page.
4. Netlify gives you a random URL like `https://random-name-123.netlify.app`.
5. **Share that URL** — that is your public signup page.  
   Optional: **Site settings → Domain management** to rename the subdomain.

**Option B — GitHub Pages (step by step)**

Do this **after** sections 3–4 so **`js/config.js`** already contains your real **`WEB_APP_URL`**.

1. **Create a GitHub account** (if you don’t have one): [https://github.com/signup](https://github.com/signup).

2. **Create a new repository**
   - Go to [https://github.com/new](https://github.com/new).
   - **Repository name:** e.g. `awi-coaching-lunches` (anything you like).
   - Choose **Public** (free GitHub Pages for a **project site** is simplest with a public repo).
   - Leave “Add a README” **unchecked** (you’ll upload your own files).
   - Click **Create repository**.

3. **Upload your site files**
   - On the empty repo page, use **uploading an existing file** (or use Git on your computer — both work).
   - You must upload the **contents** of your project so the **root** of the repo looks like this:
     - `index.html`
     - folder `css/` with `styles.css` inside
     - folder `js/` with `config.js` and `app.js` inside
     - folder `assets/` with your hero image, etc.
   - **Do not** upload only `index.html` — the page needs `css/`, `js/`, and `assets/` as well.
   - You **do not** need to upload `SETUP.md`, `google-apps-script/`, or `Participants … xlsx` for the site to run (optional files are fine to omit).
   - Commit with a message like `Deploy signup page` and save.

4. **Turn on GitHub Pages**
   - Open the repo → **Settings** (top bar).
   - Left sidebar → **Pages** (under “Code and automation”).
   - **Build and deployment** → **Source:** **Deploy from a branch**.
   - **Branch:** `main` (or `master` if that’s what your repo uses), folder **`/ (root)`**.
   - Click **Save**.

5. **Wait for the build**
   - After 30 seconds to a few minutes, GitHub shows a green box on the Pages settings page: **“Your site is live at …”**
   - The address looks like:  
     **`https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/`**  
     Example: repo `awi-coaching-lunches` under user `janesmith` →  
     `https://janesmith.github.io/awi-coaching-lunches/`

6. **Open that URL in the browser**
   - Use the **trailing slash** URL GitHub shows (or add `/index.html` if needed).
   - Test the form: sessions should load and signup should work (same **`WEB_APP_URL`** in `config.js` as before).

7. **What to share with participants**
   - Share **only** the **GitHub Pages** link above (`https://….github.io/…/`).  
   - That is the **public signup page**, not your source project. People don’t need the repo link unless you want them to.

8. **When you change something later**
   - Edit files locally (or on GitHub), commit and push / re-upload.
   - Wait a minute and **hard-refresh** the page (Ctrl+F5) to see updates.

**If the site is 404:** confirm **Settings → Pages** shows the live URL; wait 2–3 minutes after the first push; check that **`index.html`** is at the **root** of the branch you deployed (not only inside a subfolder, unless you chose **/docs** on purpose).

**Option C — Stay inside Microsoft (company policy)**

- A **“copy link”** to a file in SharePoint/OneDrive is usually **not** enough (see below).
- Ask **IT / intranet** whether you may publish a **small static site** (same folder structure) on an approved host, or use **SharePoint Site Pages / publishing** the way your org documents — that varies by tenant.

### Why Live Server works but “the link” doesn’t

**Live Server** runs a tiny **real web server** on your PC (`http://127.0.0.1:...`). The browser loads `index.html`, then requests `js/config.js`, `css/styles.css`, and `assets/...` as normal web URLs. The signup form can call Google (`fetch`).

A **shared link** to a file in **OneDrive**, **SharePoint**, or **email** is usually **not** that:

- It may open the HTML **inside a preview / viewer**, or **download** the file, so scripts and styles don’t load like a website.
- Paths like `js/config.js` fail because there is **no web server** mapping the folder structure for that URL.
- Some links require **login** or block **inline scripts** for security.

**What to do:** Put the **entire project folder** (same structure as on your machine) on a host that serves **static sites** over `https://`, for example:

- Your org’s **internal web** or **SharePoint “Site pages” / published site** (if your IT allows hosting HTML/CSS/JS that way — not the same as a document link to `index.html`).
- **Netlify**, **GitHub Pages**, **Azure Static Web Apps**, or similar.

Then share the **page URL** that starts with `https://` and ends with your site path (often `/` or `/index.html`). **Do not** rely on “copy link” to a file in OneDrive as the public signup page.

---

## 6. Swap the hero image

1. Add your image under **`assets/`** (e.g. `hero.jpg`).
2. In **`js/config.js`**, set **`HERO_IMAGE`** to that path (e.g. `"assets/hero.jpg"`).

The file extension must match the real format (e.g. don’t save a GIF or JPEG as `hero.svg` — the browser will not render it).

The banner uses a dark gradient overlay so white title text stays readable.

---

## Privacy & operations

- Signups are stored in your Google Sheet; restrict sharing of the Sheet and Apps Script project as needed.
- To change session dates or capacity, edit **`js/config.js`** and the matching constants at the top of **`google-apps-script/Code.gs`**, then redeploy a new Web App version.

---

## Troubleshooting

| Issue | What to check |
|--------|----------------|
| “Setup needed” on the page | `WEB_APP_URL` in `js/config.js` is still the placeholder or invalid. |
| Load error when opening sessions | Web App deployed with **Anyone**; URL is the `/exec` link; try a new deployment version after script edits. |
| Hero banner is blank / missing | Fixed in `app.js` by resolving `HERO_IMAGE` to a full URL. If it still fails, confirm `assets/` is deployed next to `index.html` and hard-refresh (Ctrl+F5). |
| **“Failed to fetch”** on submit or load | Don’t open `index.html` as a **file** (`file://`); use **http://localhost** or a hosted URL. The form posts `text/plain` JSON to avoid CORS preflight issues. Confirm Web App is deployed with **Anyone** and redeploy after changing `Code.gs`. Corporate networks sometimes block `script.google.com`. |
| Signup works but **names don’t appear** under a session | Google Sheets often turns `2026-05-29` into a **date**. The API then used a different key than the page. **Redeploy** the latest `Code.gs` (normalizes dates). Optionally set column **D (SessionId)** to **Format → Number → Plain text** for existing rows. |
| POST works but GET doesn’t | Use the exact deployment URL; ensure `doGet` is saved and redeployed. |
| “Sheet not found” | Run `setupSheet()` once, or create a sheet tab named exactly `Signups` with the header row. |
