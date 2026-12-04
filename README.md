# Sandesh & Sivani — Wedding Invitation

Static wedding invitation site built with pure HTML, CSS, and HTML5 Canvas for effortless Git hosting (GitHub Pages, Cloudflare Pages, Netlify, or Vercel).

## Structure

- `index.html` — Multi-section wedding invitation (`S S` monogram cover, love story quote, countdown, and venue/map section for Dinesh Auditorium, Kannur)
- `styles.css` — Full-bleed native HTML5 ocean video cover, coastal shade sections, white calligraphy styling, and responsive layout
- `script.js` — Native background video playback, synthesized Web Audio ocean surf toggle, live wedding countdown, and scroll reveals
- `assets/ocean.mp4` — Local looping aerial ocean waves video (no external embed overlays)

## Preview Locally

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

## Host on GitHub Pages

1. Push this folder to a GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Add wedding invitation cover page"
   git branch -M main
   git remote add origin <your-repo-url>
   git push -u origin main
   ```
2. In your GitHub repository, go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, and click **Save**.
