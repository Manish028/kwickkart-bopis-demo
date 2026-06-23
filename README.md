# KwickKart BOPIS AI — Demo Deployment Package

This folder contains everything needed to put the interactive prototype online
for free. No build step is required — it's a static page that loads React
from a CDN, so any static host works.

Files:
- index.html  — entry point
- app.js      — the prototype (Shopping Assistant, BDC Dashboard, KPI Dashboard)
- .nojekyll   — tells GitHub Pages to serve files as-is (no processing)

---

## Option 1 — GitHub Pages (recommended, permanent free link)

1. Create a free account at github.com (skip if you already have one)
2. Create a new **public** repository, e.g. `kwickkart-bopis-demo`
3. Upload index.html, app.js, and .nojekyll to the repo root
   (drag-and-drop on the "Add file → Upload files" page — no command line needed)
4. Go to Settings → Pages
5. Under "Source," choose: Deploy from a branch → Branch: main → Folder: / (root) → Save
6. Wait about a minute. Your live link will be:
   https://<your-username>.github.io/kwickkart-bopis-demo/

This link works permanently and updates automatically any time you upload new files.

---

## Option 2 — Netlify Drop (fastest, live in under a minute)

1. Go to https://app.netlify.com/drop
2. Drag this entire folder into the browser window
3. You'll instantly get a link like https://random-name.netlify.app
4. (Optional) Create a free Netlify account afterwards to claim the site
   permanently and rename the URL — otherwise unclaimed drops may expire.

---

## Option 3 — Vercel

1. Go to https://vercel.com and sign up free (GitHub login is fastest)
2. Click "Add New… → Project → Upload" (or connect the GitHub repo from Option 1)
3. Deploy with default settings (no build command needed)
4. Your link will be: https://<project-name>.vercel.app

---

## Notes

- All three options are free indefinitely for a static site like this one —
  there's no 1-year limit, and no credit card is required.
- The app has no backend: all "AI" responses and data are simulated in the
  browser (see KwickKart_BOPIS_AI_Prototype_Architecture.docx for details).
- To update the live demo later, just replace app.js / index.html in the
  same repo (GitHub Pages) or re-drag the folder (Netlify Drop) — the URL
  stays the same.
