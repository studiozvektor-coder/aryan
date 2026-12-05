# VEKTOR (`@vektor.studioz`) — Portfolio Website

Clean, image-free, warm light-editorial single-page portfolio for **Vektor** (founded by **Aryan**, `@aryan.12.__`), built for Finance, Trading, and Business creators with zero framework bloat and ready for **GitHub Pages**.

---

## Folder Structure

```text
vektor-site/
├── index.html
├── styles.css
├── script.js
├── videos.json
└── README.md
```

---

## Swapping Projects

Update both `videos.json` (synced automatically on GitHub Pages) and the matching card inside `index.html` (pre-rendered for instant display).

---

## Deploying to GitHub Pages

```bash
cd vektor-site
git init
git add .
git commit -m "Update Vektor portfolio: image-free light editorial + Calendly CTAs"
git branch -M main
git remote add origin https://github.com/<YOUR-USERNAME>/<YOUR-REPO>.git
git push -u origin main
```

Then open **Repository Settings → Pages**, set **Source** to **Deploy from a branch**, choose **`main`** / **`/ (root)`**, and click **Save**.
