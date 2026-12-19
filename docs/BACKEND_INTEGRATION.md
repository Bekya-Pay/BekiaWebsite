# Bekya Pay website: backend integration guide

Everything the backend team needs to wire the website to BekiaBack: the endpoint, every field of every section, how the site behaves when data is missing, and the exact image sizes for mobile, tablet and desktop.

- Frontend repo: Next.js (App Router), **static export** (`output: "export"`), Tailwind, framer-motion.
- Languages: Arabic (`ar`, RTL, default) and English (`en`, LTR).
- Last verified against the code on branch `revamp/nextjs`.

---

## 1. How the connection works

The site is a static export. There is **no server rendering**, so the HTML is built once and the browser fetches content every time a page opens.

```
Browser ──GET {NEXT_PUBLIC_API_URL}/website/clients ──▶ BekiaBack
         ──GET .../website/news?limit=9&offset=0   ──▶
         ──GET .../website/news/12                 ──▶
        ◀────────── one JSON array (or post) ───────────
```

- **One request per section, made only when that section is about to be shown.** `lib/useRemote.ts`
  watches the section's own element and starts the request 400 px before it reaches the screen, so a
  visitor who never scrolls past the hero downloads nothing but the hero. Two sections reading the
  same list (the news bar and the news cards) still share a single request (`lib/api.ts` `once`).
- A failed request is **retried** on the next render rather than cached as an error.
- Changes made in the dashboard show up for visitors **without redeploying the site**.
- There is **no authentication**. The endpoint is public, read-only `GET`.
- The base URL is baked in at **build time** (`NEXT_PUBLIC_API_URL`). Changing it needs a rebuild.

### 1.1 Environment

| Variable | Where | Value |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `.env.local` (dev), GitHub repo variable (CI) | `https://api.bekyapay.com` (no trailing slash needed; one is stripped) |
| `NEXT_PUBLIC_MOCK_NEWS` | `.env.local` only | `1` shows sample news without the API |
| `NEXT_PUBLIC_MOCK_FEEDBACK` | `.env.local` only | `1` shows sample testimonials |
| `NEXT_PUBLIC_MOCK_COLLECT` | `.env.local` only | `1` shows sample collected items |

Mock flags are for local previews. Never set them in CI or production.

CI: `.github/workflows/deploy.yml` reads the repo variable `NEXT_PUBLIC_API_URL`. `deploy-server.yml` falls back to `https://api.bekyapay.com` when the variable is unset.

> If `NEXT_PUBLIC_API_URL` is missing at build time, every API call throws and the site shows its **static fallbacks** (see section 3). This is the first thing to check when "the backend content doesn't show".

### 1.2 CORS (required)

The browser calls the API from the website's origin, so the API must send CORS headers.

```
Access-Control-Allow-Origin: <site origin>      # or *, since the endpoint is public
Access-Control-Allow-Methods: GET, OPTIONS
Access-Control-Allow-Headers: Accept
```

Origins to allow: the production domain, any staging domain, `http://localhost:3000` for local development.

The site sends `Accept: application/json` and no cookies or custom headers, so no preflight is triggered.

### 1.3 Caching (recommended)

Every visitor makes this request, so cache it:

```
Cache-Control: public, max-age=60, stale-while-revalidate=300
```

Lower `max-age` means dashboard edits appear faster; higher means less load.

---

## 2. The endpoints

| Endpoint | What it returns |
|---|---|
| `GET /website/<section>` | **what the site uses.** One section as a JSON array: `clients`, `partners`, `collect`, `feedback`, `news` |
| `GET /website/news/:id` | one post with `description_*` and `images` |
| `GET /website/content` | all five sections in one object — still served, kept for anything else that reads it. The site no longer calls it |

`GET /website/news` accepts `?limit=` (1–100) and `?offset=` and answers with that page, newest
first; fewer items than `limit` means the end of the list. Neither parameter sends the whole section.
An unknown section name is a `404`, not an empty array.

**A news item in a list is smaller than a post.** `GET /website/news` and `content.news[]` leave out
`description_ar`, `description_en` and `images` — a card never shows them, and they are the heaviest
columns. Only `GET /website/news/:id` sends them.

### `GET /website/content`

Returns every staff-managed section in one response.

**Rules the backend must follow**

1. Return **only visible items**. The site shows everything it receives and does no filtering of its own, except the featured and limit rules in section 4.
2. Return items **already sorted in display order** (the dashboard's `sort_order`). The site keeps the order it gets. News is sorted newest first.
3. Every key below must be present. Send `[]` for an empty section, never `null` or a missing key. (The site tolerates missing keys by treating them as `[]`.)
4. Status must be `200` with `Content-Type: application/json`. Any other status makes the site use its fallbacks.
5. Text fields can be `null` in one language. The site shows the other language instead (`name_ar` null, so `name_en` is shown, and the reverse). Send at least one language for every text field.
6. `id` must be a **unique integer** per section item. News `id`s appear in public URLs (`/en/news/?id=12`) so they must be stable.

### 2.1 Full response shape

```json
{
  "clients": [
    { "id": 1, "name_ar": "صيدلية الدواء", "name_en": "El Dawaa Pharmacy", "image": "https://cdn.bekyapay.com/clients/eldawaa.png" }
  ],
  "partners": [
    { "id": 1, "name_ar": "فنتشر لاب", "name_en": "AUC Venture Lab", "image": "https://cdn.bekyapay.com/partners/auc.png" }
  ],
  "collect": [
    { "id": 1, "name_ar": "بلاستيك", "name_en": "Plastic", "image": "https://cdn.bekyapay.com/collect/plastic.png", "kind": "waste" },
    { "id": 9, "name_ar": "ثلاجة", "name_en": "Fridge", "image": "https://cdn.bekyapay.com/collect/fridge.png", "kind": "scrap" }
  ],
  "feedback": [
    {
      "id": 1,
      "customer_name": "Mona Hassan",
      "feedback_ar": "خدمة ممتازة",
      "feedback_en": "Excellent service",
      "rating": 5,
      "image": "https://cdn.bekyapay.com/feedback/mona.jpg"
    }
  ],
  "news": [
    {
      "id": 12,
      "title_ar": "بيكيا باي توسّع خدمة الجمع إلى مدن جديدة",
      "title_en": "Bekya Pay expands pickups to new cities",
      "excerpt_ar": "بدأنا استقبال طلبات الجمع في مناطق جديدة هذا الشهر.",
      "excerpt_en": "Pickup requests are now open in new areas this month.",
      "description_ar": "فقرة أولى.\n\nفقرة ثانية.",
      "description_en": "First paragraph.\n\nSecond paragraph.",
      "image": "https://cdn.bekyapay.com/news/12/cover.jpg",
      "images": ["https://cdn.bekyapay.com/news/12/2.jpg", "https://cdn.bekyapay.com/news/12/3.jpg"],
      "published_at": "2026-11-20",
      "is_featured": true
    }
  ]
}
```

### 2.2 Field rules common to all sections

| Rule | Detail |
|---|---|
| Image URLs | Absolute `https://` URLs (recommended). A relative path such as `/images/x.png` also works for `clients` and `partners` only, and resolves against the website itself, not the API. |
| Image availability | The image host must also allow hotlinking from the website origin and serve over HTTPS. |
| Text | Plain text. No HTML is rendered. Line breaks `\n` are honoured only in `news.description_*`. |
| Language fallback | The site shows `*_ar` for Arabic and `*_en` for English, falling back to the other when the chosen one is `null`. Empty string `""` is **not** treated as missing, so send `null` for "not translated". |
| Dates | `published_at` is `YYYY-MM-DD`, interpreted as UTC and shown as a long date (`20 November 2026` / `٢٠ نوفمبر ٢٠٢٦`). |

---

## 3. Sections, one by one

Each block lists: where it appears, the fields, how the site uses them, what happens when data is missing, and the image requirements.

Breakpoints used below follow Tailwind: **mobile** < 768 px, **tablet** 768–1023 px, **desktop** ≥ 1024 px. Page content is capped at **1280 px** wide.

### 3.1 Clients (`clients`)

| | |
|---|---|
| Component | `components/sections/Clients.tsx` |
| Appears | Home page, directly under the stats band |
| Look | Two counter-scrolling rows of white pill chips, each holding one logo |
| Item limit | None. Over 8 logos are split across both rows; fewer show the same logos in both rows (one reversed) |

| Field | Type | Required | Used for |
|---|---|---|---|
| `id` | integer | yes | list key |
| `name_ar` / `name_en` | string or null | recommended | logo `alt` text and hover tooltip. Send the client's name |
| `image` | string (URL) | **yes** | the logo |

**Empty / failure**
- `[]`: the whole section is hidden.
- Request failed: the site shows its legacy static client list (`lib/fallback.ts`).
- While loading: skeleton pills are shown.
- The heading counts the logos it receives ("Trusted by N+ organizations" / "أكثر من N مؤسسة بتثق في بيكيا باي"), so **send only real clients**; the number on the page equals the array length.

**Image: logo** (rendered at a fixed height, width follows the aspect ratio)

| Screen | Displayed size (CSS px) | Pill height |
|---|---|---|
| Mobile | height 48, width up to 160 | 80 |
| Tablet | height 56, width up to 192 | 96 |
| Desktop | height 56, width up to 192 | 96 |

- **Upload:** transparent **PNG** or **SVG** (SVG is best). Raster minimum **600 × 200 px** (3× the largest display box), max **400 KB**.
- Aspect ratio: anything from square to about 3.5:1. Wider than 192 px displayed gets scaled down, never cropped (`object-contain`).
- Pad the artwork evenly; avoid baked-in white or coloured backgrounds, because the pill is white.

### 3.2 Partners / investors (`partners`)

| | |
|---|---|
| Component | `components/sections/LogoMarquee.tsx` (title "Partners & investors") |
| Appears | Home page, above the news section |
| Look | Centered, wrapping row of grayscale logos that turn to full colour on hover |
| Item limit | None (wraps onto more rows) |

Same fields as clients (`id`, `name_ar`, `name_en`, `image`). `name_*` are optional here and used as `alt` and tooltip.

**Empty / failure:** `[]` hides the section. Failure shows the four legacy sponsor logos.

**Image: logo**

| Screen | Displayed size (CSS px) |
|---|---|
| Mobile | height 80, width up to 208 |
| Tablet | height 112, width up to 256 |
| Desktop | height 112, width up to 256 |

- **Upload:** transparent PNG or SVG. Raster minimum **800 × 340 px** (3× on desktop), max **500 KB**.
- Logos are shown grayscale at 80% opacity by default, so use logos that stay readable in gray.

### 3.3 What we collect (`collect`)

| | |
|---|---|
| Component | `components/sections/Collected.tsx` |
| Appears | Home page, after the packages section |
| Look | Two groups of colourful "stickers" (icon plus name), one group per `kind` |
| Item limit | None. A tidy count is **6 to 12 per kind** |

| Field | Type | Required | Used for |
|---|---|---|---|
| `id` | integer | yes | list key |
| `name_ar` / `name_en` | string or null | **yes** | the label on the sticker (at least one language) |
| `image` | string (URL) | **yes** | the item's icon (keep it colourful) |
| `kind` | `"waste"` or `"scrap"` | **yes** | group. `waste` = "Recyclables" (plastic, paper, metals, glass...). `scrap` = "Scrap & devices" (appliances, Scrap, electronics) |

Any other `kind` value is ignored by the grouping and the item will **not** appear.

**Empty / failure**
- `[]`: the section is hidden.
- A group with no items is hidden; the other group fills the width.
- Request failed: a static "sorting bins" fallback shows four bins (plastic, paper, metal, bulky) with a hard-coded list of items.

**Image: icon** (shown on a pastel sticker, so a transparent background is required)

| Screen | Displayed size (CSS px) |
|---|---|
| Mobile | 48 × 48 |
| Tablet | 56 × 56 |
| Desktop | 56 × 56 |

- **Upload:** transparent **PNG** or **SVG**, **square**, minimum **256 × 256 px** (about 4.5× the displayed size so it stays sharp on large retina screens), max **100 KB**.
- Draw the icon with about 8% padding. Use full colour (no monochrome), since the sticker background is pastel and the site does not tint it.
- Keep one illustration style across all items.

### 3.4 Clients feedback / testimonials (`feedback`)

| | |
|---|---|
| Component | `components/sections/Testimonials.tsx`, `components/ui/TestimonialCard.tsx` |
| Appears | Home page, after "What we collect" |
| Look | Horizontal autoplaying slider of light cards (1 / 2 / 3 per view on mobile / tablet / desktop) |
| Item limit | None. **6 to 10** works well. Send them in the order you want |

| Field | Type | Required | Used for |
|---|---|---|---|
| `id` | integer | yes | list key |
| `customer_name` | string | **yes** | name under the quote, and the avatar initial when there is no photo |
| `feedback_ar` / `feedback_en` | string or null | **yes** (one) | the quote. Keep under about 280 characters so the cards stay level |
| `rating` | number 0 to 5, or `null` | no | stars. Rounded to a whole number. `null` shows **no stars** at all |
| `image` | string (URL) or null | no | customer photo. `null` shows a yellow circle with the first letter of the name |

**Empty / failure:** `[]` **or** a failed request hides the whole section (there is no static fallback).

**Image: customer photo**

| Screen | Displayed size (CSS px) |
|---|---|
| Mobile / Tablet / Desktop | 48 × 48 circle |

- **Upload:** **square** JPG, PNG or WebP, minimum **256 × 256 px**, max **100 KB**. The site crops it to a circle, so keep the face centered.

### 3.5 News (`news`)

News drives **three** places from the same list.

| Place | Component | Behaviour |
|---|---|---|
| Announcement bar under the hero | `components/sections/NewsBar.tsx` | Shows **only** items with `is_featured: true`. One item stays still; two or more scroll in a loop and pause on hover. Each title links to the news detail page |
| News section on the home page | `components/sections/News.tsx` | Shows the **3 newest**, with featured items lifted to the front. Each card is a link to the detail page |
| Detail page | `components/sections/NewsDetail.tsx` at `/{locale}/news/?id={id}` | Gallery, date, title, excerpt and description |

| Field | Type | Required | Used for |
|---|---|---|---|
| `id` | integer | **yes** | list key and the detail URL `?id=` |
| `title_ar` / `title_en` | string or null | **yes** (one) | card title, bar text, detail heading |
| `excerpt_ar` / `excerpt_en` | string or null | recommended | 3-line summary on the card, and the intro under the detail heading. If both are `null` the card shows no summary |
| `description_ar` / `description_en` | string or null | recommended | the full article text on the detail page. Blank lines become paragraphs. Plain text, no HTML. If both are `null` the detail page shows only the excerpt |
| `image` | string (URL) | **yes** | cover photo: card image, and the first (large) photo on the detail page |
| `images` | array of string (URL) | no | extra photos after the cover. Send `[]` or omit when there are none. Shown as a thumbnail row under the large photo |
| `published_at` | string `YYYY-MM-DD` | **yes** | the date on the card and the detail page. The API must sort by this, newest first |
| `is_featured` | boolean | **yes** | `true` also shows the title in the announcement bar and lifts the post to the front of the home section |

**Empty / failure**
- `[]` or a failed request: the bar and the section are hidden (no fallback).
- Detail page with an unknown or removed `id`: shows "News post not found" with a link back.
- Detail page while loading: a gray placeholder.

**The detail page fetches its own post** from `GET /website/news/:id`, so any post opens by link, not
just the ones the home page lists, and a visitor only downloads the body and gallery of the post they
are reading. Until 2026-12-13 it searched the home page's list instead, so only the newest 3 posts
could open and every other link read "News post not found".

**The archive** at `/<locale>/news/` lists every post, 9 per request through `?limit=` / `?offset=`.
`/<locale>/news/?id=` is one post. The id has to travel in the query because the site is a static
export, so anything that rewrites the URL must carry the query across — the language switch does
(`components/ui/LangSwitch.tsx`).

**Image: cover and gallery photos** (all news photos use **16:9**)

| Where | Mobile | Tablet | Desktop |
|---|---|---|---|
| Home card (16:9 frame) | about 358 × 201 | about 219 × 123 | about 389 × 219 |
| Detail large photo (16:9 frame) | about 358 × 201 | about 704 × 396 | about 704 × 396 |
| Detail thumbnails (square crop) | about 80 × 80 (4 per row) | about 131 × 131 (5 per row) | about 131 × 131 |

- **Upload one file per photo at 1600 × 900 px (16:9)**. It covers the largest slot at 2× retina, and the browser scales it down for the smaller slots.
- Format: **JPG or WebP**, quality about 80, target **150 to 300 KB**, hard max **500 KB**.
- The card and the large detail photo **do not crop**: the full photo is shown (`object-contain`) over a blurred copy of itself, so a photo that is not 16:9 gets soft blurred bars on its sides. 16:9 gives a perfect fit with no bars. Only the square **thumbnails** center-crop, so keep the subject in the **center 70%**.
- Photos are never stretched. See `docs/IMAGE_SPECS.md` for every image on the site.
- The site sends the same URL to every device. For faster mobile loading, the backend can serve a smaller version when asked (for example `?w=800`), but the site does not request it yet.

### 3.6 Sections that are **not** driven by the backend

These are static today (text in `lib/content.ts`, `lib/i18n.ts`, images in `/public`). They are listed so nobody expects them to change from the dashboard.

| Section | Source |
|---|---|
| Hero (headline, photos, store badges) | `lib/content.ts`, `/public/images` |
| Stats band (numbers) | `heroStats` in `lib/content.ts` |
| About, Services, Coverage map, How it works, Packages, Impact, FAQ, App download, Team, Events, Terms | `lib/content.ts`, `/public` |
| Navigation and footer links | `lib/site.ts` |

If the business wants any of them editable (the **stats numbers** and the **hero** are the likeliest), they need new fields and endpoints. See section 7.

---

## 4. Behaviour matrix

| Section | `[]` (empty) | Request failed | Loading |
|---|---|---|---|
| Clients | hidden | legacy static logos | skeleton placeholders |
| Partners | hidden | legacy sponsor logos | skeleton placeholders |
| Collect | hidden | static sorting bins | skeleton placeholders |
| Feedback | hidden | hidden | skeleton placeholders |
| News bar | hidden | hidden | hidden |
| News section | hidden | hidden | skeleton placeholders |
| News detail | "not found" message | "not found" message | gray placeholder |

---

## 5. Image specification summary

All sizes are CSS pixels as rendered. "Upload" is what staff should upload (the dashboard should validate or resize to it). Retina (2× to 3×) is already included in the "Upload" size.

### 5.1 Backend-managed images

| Section | Image | Mobile (< 768) | Tablet (768-1023) | Desktop (>= 1024) | **Upload** | Format | Max size | Background |
|---|---|---|---|---|---|---|---|---|
| Clients | Logo | h 48, w <= 160 | h 56, w <= 192 | h 56, w <= 192 | **600 × 200** or wider (keep ratio) | PNG / SVG | 400 KB | transparent |
| Partners | Logo | h 80, w <= 208 | h 112, w <= 256 | h 112, w <= 256 | **800 × 340** or wider (keep ratio) | PNG / SVG | 500 KB | transparent |
| Collect | Item icon | 48 × 48 | 56 × 56 | 56 × 56 | **256 × 256** (square) | PNG / SVG | 100 KB | transparent |
| Feedback | Customer photo | 48 × 48 | 48 × 48 | 48 × 48 | **256 × 256** (square) | JPG / PNG / WebP | 100 KB | any |
| News | Cover and gallery photos | card ~358 × 201 / detail ~358 × 201 | card ~219 × 123 / detail ~704 × 396 | card ~389 × 219 / detail ~704 × 396 | **1600 × 900** (16:9) | JPG / WebP | 500 KB | any |

### 5.2 Static site images (managed in the repo, `/public/images`)

Included so designers know the sizes when they replace artwork. Not editable from the dashboard.

| Image | File | Where | Mobile | Tablet | Desktop | Current file | Recommended file |
|---|---|---|---|---|---|---|---|
| Hero (desktop and tablet) | `Hero-ar.jpg`, `Hero-en.jpg` | Home hero, full-bleed `object-cover`, height at least 85% of the screen | not used | full width (768-1023) | full width (up to 2560) | 2560 × 1440 | **2560 × 1440**, JPG, <= 400 KB |
| Hero (phone) | `Hero-ar-mobile.jpg`, `Hero-en-mobile.jpg` | Used below 768 px only. The top 60% is faded so text stays readable | full width, about 390 × 720 | not used | not used | **2560 × 1440 (landscape)** | **1080 × 1920 (portrait)**, JPG, <= 300 KB |
| About photo | `Home2.jpg` | Home "About", about one third of the width on desktop | full width | about one third | about one third | 2711 × 1815 | **1600 × 1067**, JPG |
| App promo video poster | `/videos/app-demo.jpg` | App download section | max-width | max-width | max-width | 1280 × 960 | keep |
| App illustration | `Bekya.png` | App download section | full width | half | half | 1920 × 1080 | keep, transparent PNG |
| Store badges | `GetOnAppStore.png`, `GetOnGooglePlay.png` | Hero (150 × 50), App download (180 × 60) | | | | 1884 × 628 | keep |
| News sample covers | `Home1.jpg` | Mock only | | | | **7280 × 4080 (too large)** | do not use in production; compress |

**Notes**
- The hero image is the page's largest asset. The phone version is currently a **landscape** 2560 × 1440 file, so phones load a heavy image and the person may be cropped. A real portrait crop (1080 × 1920) is recommended.
- Between 768 and 1023 px (tablets, portrait) the desktop hero is used, cropped to the centre. Keep the person and the headline area inside the **middle 60%** of the image.
- There is no `srcset`. Each file is one download for its breakpoint group.

---

## 6. Implementation checklist for the backend

- [ ] `GET /website/<section>` returns `200` and a JSON **array** for each of `clients`, `partners`, `collect`, `feedback`, `news`; an unknown name is `404`.
- [ ] `GET /website/news?limit=9&offset=0` pages, newest first, and `GET /website/news/:id` adds `description_*` and `images`.
- [ ] `GET /website/content` still returns `200` JSON with all five keys: `clients`, `partners`, `collect`, `feedback`, `news`.
- [ ] Hidden or disabled items are excluded; items are sorted by the dashboard's order (news: `published_at` descending).
- [ ] Every image field is an absolute HTTPS URL on a host that allows the website origin.
- [ ] CORS allows the production, staging and `http://localhost:3000` origins for `GET`.
- [ ] `Cache-Control` is set (section 1.3).
- [ ] `collect[].kind` is exactly `"waste"` or `"scrap"`.
- [ ] `feedback[].rating` is `null` or a number from 0 to 5.
- [ ] `news[].id` is a stable integer; `published_at` is `YYYY-MM-DD`; `is_featured` is a boolean.
- [ ] `news[].images` is an array of URLs (or omitted).
- [ ] `*_ar` / `*_en` are `null` (not `""`) when a language is not provided.
- [ ] Dashboard upload validators match the "Upload" column in section 5.1.
- [ ] Set the `NEXT_PUBLIC_API_URL` repository variable in GitHub and rebuild the site.

### Quick tests

```bash
API=https://api.bekyapay.com

# status, JSON and CORS in one shot — the site's own origin must be allowed
curl -s -D - -o /dev/null -H "Origin: https://bekyapay.com" "$API/website/clients" | head -20

# each section's item count
for s in clients partners collect feedback news; do echo -n "$s: "; curl -s "$API/website/$s" | jq 'length'; done

# a news list must not carry the body or gallery (should print nothing)
curl -s "$API/website/news" | jq '.[] | select(has("description_ar") or has("images"))'

# one post must carry them
curl -s "$API/website/news/1" | jq '{id, has_body: (.description_ar != null or .description_en != null), photos: (.images|length)}'

# paging: 2 items, then the next 2, with no overlap
curl -s "$API/website/news?limit=2&offset=0" | jq '[.[].id]'
curl -s "$API/website/news?limit=2&offset=2" | jq '[.[].id]'

# bad collect kinds (should print nothing)
curl -s "$API/website/collect" | jq '.[] | select(.kind != "waste" and .kind != "scrap")'
```

In the browser: open DevTools, Network tab, filter `website`, and watch the per-section requests
appear as you scroll. If a section is missing, the Console shows the error from `lib/api.ts`.

---

## 7. Known gaps and recommended next steps

1. ~~**Detail page depends on the list.**~~ **Done (2026-12-13).** `GET /website/news/:id` serves the
   full post, the list endpoints send the light shape, and the site has an archive page.
2. **Responsive images.** The API sends one URL per image. Supporting `?w=` variants (or `image_sm` and `image_lg` fields) would let phones download smaller files.
3. **Editable stats, hero and FAQ.** Currently static (section 3.6). Candidate fields: `stats: [{ id, value, label_ar, label_en }]` for the numbers band.
4. **Hero phone image.** Replace the landscape file with a true portrait crop (section 5.2).
5. **Clean URLs for news.** Because the site is a static export, news uses `?id=`. If the site moves to a server (Node or edge hosting), it can use `/news/12` and generate share previews (Open Graph title and image per post).
6. **Errors are silent.** A failed request falls back or hides the section without telling the visitor. Add monitoring on the API, not only the site.

---

## 8. File map (where each thing lives in the site)

| Concern | File |
|---|---|
| API client, types, mock data | `lib/api.ts` |
| Fetch hook (lazy per section, loading, failed, empty states) | `lib/useRemote.ts` |
| Static fallbacks for clients and partners | `lib/fallback.ts` |
| Clients | `components/sections/Clients.tsx` |
| Partners / investors | `components/sections/LogoMarquee.tsx` |
| What we collect (and the static bins fallback) | `components/sections/Collected.tsx` |
| Testimonials | `components/sections/Testimonials.tsx`, `components/ui/TestimonialCard.tsx` |
| News bar | `components/sections/NewsBar.tsx` |
| News section (home, newest 3) | `components/sections/News.tsx` |
| News card, shared by the home section and the archive | `components/ui/NewsCard.tsx` |
| News page: archive or one post, by `?id=` | `app/[locale]/news/page.tsx`, `components/sections/NewsRoute.tsx` |
| News archive (paged) | `components/sections/NewsArchive.tsx` |
| News detail | `components/sections/NewsDetail.tsx` |
| Language switch (keeps the query string) | `components/ui/LangSwitch.tsx` |
| Page order | `app/[locale]/page.tsx` |
| Build config | `next.config.ts`, `.github/workflows/*.yml` |
