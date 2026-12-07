# Portfolio demos: showcase websites

Four demo websites to send to prospects, plus a gallery page that links them all.

| Page | Path | Style |
|---|---|---|
| Gallery (send this link first) | `/` | Dark, presents the 4 demos |
| Dentist | `/dentiste/` | Teal, modern, rounded |
| Lawyer | `/avocat/` | Navy + gold, serif, sober (no testimonials or prices: bar rules) |
| Speech therapist / psy | `/orthophoniste/` | Warm, playful, parent-focused |
| Accounting firm / SME | `/fiduciaire/` | Dark indigo, corporate, pricing + fiscal calendar |

**Stack:** HTML + Tailwind CSS v4 (compiled) + [Motion](https://motion.dev) (the framework-free version of Framer Motion) + Lucide icons.
Everything is static and stored locally (no CDN JS), and the built CSS is committed, so it runs anywhere with no build step.

## Features on every page
- Fully responsive (tested at 390 px mobile and 1440 px desktop), mobile menu
- Hero headline revealed word by word, staggered scroll reveals, animated counters and bars, parallax, 3D tilt cards, magnetic buttons, scroll progress bar
- FAQ accordion, tabs (orthophoniste), testimonial marquee (dentiste)
- Contact form that **opens WhatsApp with the message pre-filled** (no backend needed)
- Floating WhatsApp button, Google Maps embed, SEO meta tags
- Respects "reduced motion" accessibility settings; content stays visible without JavaScript

## Run locally
```bash
npm install          # once
npm run dev          # rebuilds CSS on every change (keep it running)
npm run serve        # in another terminal → http://localhost:5173
```
After editing HTML, `npm run build` regenerates `assets/css/styles.css`. Commit that file.

## Deploy
**GitHub**
```bash
git init
git add .
git commit -m "Portfolio demos"
git branch -M main
git remote add origin https://github.com/<your-user>/portfolio-demos.git
git push -u origin main
```
**Vercel:** vercel.com → *Add New Project* → import the repo → Framework preset **Other** → Deploy. `vercel.json` already sets the build command (`npm run build`) and the output folder (`dist`).
Your links will be `https://<project>.vercel.app/dentiste/` and so on.

## Turn a demo into a real client site
1. Copy the folder (e.g. `dentiste/` → `dr-bennani/`).
2. Search and replace in the HTML:
   - Name, specialty, address, hours, phone (`05 22 00 00 00`, `tel:+212522000000`)
   - WhatsApp number **`212600000000`** (appears in `data-whatsapp` and `wa.me` links): use the format 212 + number without the 0
   - Google Maps: change `q=...` in the iframe `src`
   - Remove "Site de démonstration · contenu fictif" in the footer
3. Replace the placeholder blocks (`[ Photo du docteur ]`...) with real photos: put images in `assets/img/` and use `<img src="../assets/img/photo.jpg" class="h-full w-full object-cover" alt="...">`.
4. Colours and fonts: edit the `:root { --c-brand ... }` block in the page `<head>`. No rebuild needed for colour changes.
5. `npm run build`, commit, push. Vercel redeploys automatically. Connect the client's domain in Vercel → Settings → Domains.

## Project layout
```
index.html              gallery
dentiste/ avocat/ orthophoniste/ fiduciaire/   one demo each
assets/css/styles.css   built Tailwind CSS (generated)
assets/js/main.js       all animations and interactions (data-attributes)
assets/js/motion.js     Motion library
assets/js/lucide.min.js icons
src/input.css           Tailwind source: theme tokens, shared components
```

### Animation attributes (reuse them in new pages)
| Attribute | Effect |
|---|---|
| `data-hero` | children fade up one after another on load |
| `data-split` | headline revealed word by word (inside `data-hero`) |
| `data-reveal="up/left/right/zoom"` | animates when scrolled into view |
| `data-stagger` | children animate one after another when visible |
| `data-count="4500" data-suffix="+"` | number counts up |
| `data-bar="72" [data-axis="x"]` | bar grows to 72 % |
| `data-parallax="-80"` | moves while scrolling |
| `data-tilt`, `data-magnetic` | 3D tilt card / magnetic button (desktop) |
| `data-acc`, `data-tabs` | accordion / tabs |
| `form data-whatsapp="212…"` | form opens WhatsApp |
