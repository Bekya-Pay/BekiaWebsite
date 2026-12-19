# Image specs for the dashboard

Every image on the website, with the aspect ratio and size to upload.
Part A is images the dashboard controls (served by the API). Part B is images baked into the
site (`/public/images`), which change only with a code deploy.

Breakpoints (Tailwind): **mobile** < 768 px, **tablet** 768–1023 px, **desktop** ≥ 1024 px.
Page content is capped at **1280 px**. "Retina" sizes below are 2× the largest slot.
Details of every field are in `docs/BACKEND_INTEGRATION.md`.

---

## A. Dynamic images (from the dashboard / API)

| # | Section | API field | Ratio | Upload size | Format | Max KB | Cropping |
|---|---|---|---|---|---|---|---|
| A1 | Clients logos (home, under stats) | `clients[].image` | free, 1:1 to 3.5:1 | **600 × 200** min | transparent PNG / SVG | 400 | none (`object-contain`) |
| A2 | Partners / investors logos | `partners[].image` | free, 1:1 to 3:1 | **800 × 340** min | transparent PNG / SVG | 500 | none (`object-contain`) |
| A3 | What we collect icons | `collect[].image` | **1:1** | **256 × 256** min | transparent PNG / SVG | 100 | none |
| A4 | Testimonial customer photo | `feedback[].image` | **1:1** | **256 × 256** min | JPG / PNG / WebP | 100 | circle crop, keep face centered |
| A5 | News cover (home card, archive card, detail main photo) | `news[].image` | **16:9** | **1600 × 900** | JPG / WebP, quality ~80 | 300 (hard max 500) | **none** (see below) |
| A6 | News gallery photos (detail page) | `news[].images[]` | **16:9** | **1600 × 900** | JPG / WebP, quality ~80 | 300 (hard max 500) | main photo none; thumbnails center-crop to square |

### Displayed sizes (CSS px)

| # | Mobile | Tablet | Desktop |
|---|---|---|---|
| A1 | h 48, w ≤ 160 (pill h 80) | h 56, w ≤ 192 (pill h 96) | h 56, w ≤ 192 (pill h 96) |
| A2 | h 80, w ≤ 208 | h 112, w ≤ 256 | h 112, w ≤ 256 |
| A3 | 48 × 48 | 56 × 56 | 56 × 56 |
| A4 | 48 × 48 circle | 48 × 48 circle | 48 × 48 circle |
| A5 card | about 358 × 201 | about 219 × 123 | about 389 × 219 |
| A5 detail main | about 358 × 201 | about 704 × 396 | about 704 × 396 |
| A6 thumbnails | about 80 × 80 (4 per row) | about 131 × 131 (5 per row) | about 131 × 131 |

### Notes per image

- **A1 / A2 logos:** pad the artwork evenly and leave the background transparent, because the pill is white. Partner logos are shown grayscale at 80% opacity until hover, so they must stay readable in gray. SVG is best.
- **A3 icons:** full-colour, about 8% padding, one illustration style across all items. They sit on a pastel sticker, so transparency is required. Only `kind` = `waste` or `scrap` is shown.
- **A4 photos:** square. A `null` image shows a yellow circle with the first letter of the name.
- **A5 / A6 news photos:** the card and the detail photo no longer crop. The sharp photo is drawn `object-contain` over a blurred copy of itself, so a non-16:9 photo shows in full with a soft blurred fill on the sides. **16:9 is still the best choice** because it fills the frame with no blurred bars. Only the square thumbnails under the detail photo center-crop, so keep the subject in the middle 70% of the photo.
- All image URLs should be absolute `https://` URLs on a host that allows hotlinking from the website origin. The site sends the same URL to every device.

---

## B. Hard-coded images (in the repo, `public/images`)

These do **not** come from the dashboard. Replace the file (same name) and redeploy.

| # | Where | File(s) | Display box | Ratio | Current size | Notes |
|---|---|---|---|---|---|---|
| B1 | Home hero, desktop (md and up) | `Hero-ar.webp`, `Hero-en.webp` (+ `.jpg`) | full-width, min-height 85 dvh, `object-cover` | **16:9** | 2560 × 1440 | keep the subject away from the text side; the language decides the side |
| B2 | Home hero, phones | `Hero-ar-mobile.webp`, `Hero-en-mobile.webp` | full-width, `object-cover`, top 60% faded under the text | 16:9 art, crop-safe | 2200 × 1238 | subject must sit in the lower 40% (the top is covered by a gradient) |
| B3 | Social share (Open Graph / Twitter) | `Hero-ar.jpg`, `Hero-en.jpg` | link previews | **1.91:1 safe** | 2560 × 1440 | keep important content centered; platforms crop to about 1.91:1 |
| B4 | Home "About" bento tile and About-page stats band | `Home2.webp` | tile about 33vw wide, min-height 26 rem, `object-cover`; band is full-width at 30% opacity | portrait-friendly (about 3:4 tile) | 1600 × 1071 | tile crops the sides heavily; keep the subject centered |
| B5 | Home services, main tile | `service_waste1.jpg` | wide: `aspect 16:10` on mobile, h 320–384 px on desktop (about 58vw), `object-cover` | **16:10** | 1954 × 1100 | |
| B6 | Services page galleries | `service_waste1.jpg`, `service_waste2.webp`, `service_elec1.webp`, `service_elec2.webp` | two per row, `aspect 4:3`, `object-cover` | **4:3** | 1600 × 1024 to 1600 × 1071 | |
| B7 | How it works (app screen) | `how/step-1.jpg` … `step-4.jpg` | phone frame `aspect 4:7`, max w 304–352 px, `object-cover` | **4:7** | 560 × 980 | upload **704 × 1232** for retina; one per step, keep the same order |
| B8 | App download banner | `bekya-phones-ar.webp`, `bekya-phones-en.webp` | max w 576 px, full width on mobile, height auto | as drawn (about 1.26:1) | 1413 × 1118 | transparent background; do not crop |
| B9 | Store badges | `GetOnAppStore.png`, `GetOnGooglePlay.png` | w 150–180 px | about 3:1 | 1884 × 628 | official badges only |
| B10 | Events page cards | `AUC_Venture_Lab.webp`, `Arab_Youth_Forum.webp`, `Digital_Egypt_CREATIVA.webp`, `Eco_Champions_Program.webp`, `Edafa.webp`, `Green_Growth_Accelerator.webp`, `Youth_Summit_Award.webp`, `Events 1 old .webp`, … | card image `aspect 4:3`, 1 / 2 / 3 per row (mobile / tablet / desktop), `object-cover` | **4:3** | about 1600 × 1066 | upload **1200 × 900** or larger; subject in the center 80% |
| B11 | Team photos (team page and home team section) | `Team 1.jpg`, `Team 2.webp`, `Team 3.png` | `aspect 15:16`, 1 / 2 / 3 per row, `object-cover` (fills the card; a near-15:16 photo loses almost nothing) | **15:16** | 598 × 633 to 1485 × 1600 | upload **1200 × 1280**; keep the face in the upper third |
| B12 | Navbar and footer logo | `logo.svg` | navbar 110 × 44, footer 150 × 60 | about 2.5:1 | 200 × 79 | SVG only (also used in the JSON-LD organisation data) |
| B13 | Home news fallbacks (used when the API is down) | `Home1.webp`, `Home2.webp`, `Events 1 old .webp` | same as A5 | **16:9** | 1600 × 897 | |
| B14 | Fallback client logos (API down) | `Partner 1-15.*`, `New Partner 1-8.*` | same as A1 | free | mixed | |
| B15 | Fallback partner logos (API down) | `Sponser 1.png`, `New Sponser 1-3.*` | same as A2 | free | mixed | |
| B16 | Fallback testimonial photos | `Testimonial 1-4.png` | same as A4 | **1:1** | mixed | |
| B17 | Browser tab icon | `favicon.ico` | 16 / 32 / 48 px | 1:1 | n/a | |
| B18 | Home demo video | `videos/app-demo.mp4`, poster `app-demo.jpg` | portrait phone frame | match the video | n/a | keep under about 10 MB |

### Which frames crop and which don't

- **Uncropped (full photo over a blurred copy, `FitImage`):** B4 (the About tile only), B5, B6, B10, B11 and the news images A5. A photo that does not match the ratio shows soft blurred bars; matching the ratio gives a perfect fit.
- **Still cropped on purpose (`object-cover`):** B1, B2, B7 and the B4 stats band on the About page, which are full-bleed backgrounds or fixed phone frames, so keep the subject in the center 70–80%.

### Rules for every hard-coded image

- Prefer **WebP**, quality about 80, target **under 250 KB** per photo.
- Upload at the ratio listed so the frame fills with no blurred bars.
- Keep both the `.webp` and the `.jpg` pair for the hero and any image listed in B3, since share previews need JPG.
