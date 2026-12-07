# Husnain Mansoor Butt – Portfolio

Static one-page portfolio (HTML + CSS + vanilla JS, no build step).

```
index.html          page markup and all content
css/style.css       layout, theme (dark/light), responsive rules
js/main.js          preloader, nav, filters, slider, skill animations, contact form
assets/             profile placeholder, project covers, background, CV PDF
```

## Run locally
```
python -m http.server 5173
```
Open http://localhost:5173

## Deploy
Upload the folder as-is to any static host (GitHub Pages, Netlify, Vercel, Cloudflare Pages).
For GitHub Pages: push to a repo and turn on Pages for the `main` branch, root folder.

## Personalise
- **Photo:** replace `assets/profile.svg` with your photo (for example `assets/profile.jpg`) and update the `<img>` in the profile card.
- **Skill percentages:** these are estimates. Edit `data-w` / `data-p` values and the visible `%` labels in `index.html`.
- **Contact form:** opens the visitor's email app (mailto). To receive messages without that, point the form at a service such as Formspree.
