# Lumira Website Mockup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a 7-page static marketing website mockup for "Lumira," a 3D interior designer application with design-to-manufacture (D2M) capabilities, per `docs/superpowers/specs/2026-08-13-lumira-design-to-manufacture-website-design.md`.

**Architecture:** Plain static HTML pages sharing one stylesheet (`css/style.css`) and one script (`js/main.js`). All media lives locally under `assets/` — images downloaded from Pexels' CDN (verified working), videos *generated locally* with ffmpeg from those stills (external video CDNs are blocked), fonts self-hosted woff2.

**Tech Stack:** HTML5, CSS custom properties, vanilla JS (IntersectionObserver), ffmpeg (video generation only, not a runtime dependency), Python 3 (link-check script only).

## Global Constraints

- Static only: no frameworks, no build step, no backend; pages must open from `file://`.
- Zero external requests at runtime: every image, video, font is a local file under `assets/`.
- All copy is original; no text/imagery/video from archisketch.com or coohom.com; mock UIs depict Lumira only; no real machine-brand logos; testimonial names clearly fictional.
- Placeholder brand: name "Lumira", base `#0B0B10`, text `#EDEAE3`, accent `#E8A34D` (frontend-design pass may refine tints, not the direction).
- Dark cinematic theme only — a deliberate single look; paint backgrounds explicitly.
- Manufacturing terms used exactly: cutlist, BOM, DXF, CIX, MPR, beamsaw, nesting, CNC.
- Every page: `<html lang="en">`, viewport meta, descriptive `<title>`, alt text on all images, `prefers-reduced-motion` respected.
- Nav order everywhere: Design · Rendering · Manufacture · Gallery · Pricing · Contact + "Book a demo" button. Filenames: `design.html`, `rendering.html`, `d2m.html`, `gallery.html`, `pricing.html`, `contact.html`, logo links to `index.html`.
- Commit after every task with a descriptive message.

## File Structure

```
index.html  design.html  rendering.html  d2m.html  gallery.html  pricing.html  contact.html
css/style.css          # tokens, base, components, page sections
js/main.js             # nav, menu, reveal, counters, modal, gallery, faq, form
assets/img/            # semantic names: hero-*.jpg, feature-*.jpg, gallery-{cat}-N.jpg, d2m-*.jpg
assets/video/          # hero-loop.mp4, showcase-reel.mp4 (+ .jpg posters)
assets/fonts/          # fraunces-*.woff2, sora-*.woff2
tools/fetch_assets.sh  # image+font downloader (documents provenance)
tools/make_videos.sh   # ffmpeg still→video generation
tools/check.py         # link/asset integrity checker
```

---

### Task 1: Image & font assets

**Files:**
- Create: `tools/fetch_assets.sh`, `assets/img/*` (~30 final), `assets/fonts/*.woff2`

**Interfaces:**
- Produces: semantic image filenames used by all page tasks (listed in Step 4's manifest) and font files consumed by Task 3's `@font-face`.

- [ ] **Step 1: Write `tools/fetch_assets.sh`** downloading ~45 candidate images to `assets/img/raw/<id>.jpg` using the verified URL pattern, at width 1600 (gallery/features) — hero at 2400:

```bash
#!/usr/bin/env bash
# Placeholder media from Pexels (free license, https://www.pexels.com/license/).
# Owner replaces these with real product renders before launch.
set -euo pipefail
mkdir -p assets/img/raw assets/fonts
img() { curl -sL "https://images.pexels.com/photos/$1/pexels-photo-$1.jpeg?auto=compress&cs=tinysrgb&w=${2:-1600}" -o "assets/img/raw/$1.jpg"; }
# candidates: living/sofa
for id in 1571460 1571459 1643383 1648776 1866149 2089698 1457842 276724; do img $id; done
# kitchen
for id in 2724749 2062426 3214064 1080721 2724748 1599791; do img $id; done
# bedroom
for id in 1454806 90317 1743229 2082087 3773575; do img $id; done
# office / commercial
for id in 1957477 667838 245240 1170412 380768; do img $id; done
# bathroom / wardrobe / detail
for id in 1909791 342800 6585757 271624 2251247 1329711; do img $id; done
# workshop / joinery / material (d2m)
for id in 1094767 175709 3822843 5974053 1094770 3637786 1216589 2820884; do img $id; done
# dark architectural (hero candidates)
for id in 1123262 2079249 3288102 2098405 6480707 7031406; do img $id 2400; done
# fonts: Fraunces (display) + Sora (body) via Google Fonts CSS API
UA="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"
curl -s -A "$UA" "https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,300;0,400;0,500;1,400&family=Sora:wght@300;400;500;600&display=swap" -o /tmp/fonts.css
grep -o 'https://fonts.gstatic.com/[^)]*\.woff2' /tmp/fonts.css | sort -u | while read -r u; do curl -s "$u" -o "assets/fonts/$(basename "$u")"; done
cp /tmp/fonts.css assets/fonts/source.css   # keep for unicode-range mapping
```

- [ ] **Step 2: Run it** — `bash tools/fetch_assets.sh`. Expected: ~45 jpgs in `assets/img/raw/`, several woff2 in `assets/fonts/`.
- [ ] **Step 3: Verify integrity** — `file assets/img/raw/*.jpg | grep -v "JPEG image" || echo ALL_OK`; delete any non-JPEG (failed IDs). Expected: ALL_OK or removals noted.
- [ ] **Step 4: Visual triage** — Read each image with the Read tool; assign the best to this manifest via `cp raw/<id>.jpg <semantic>.jpg` (keep `raw/` until Task 9, then delete):
  - `hero-main.jpg` (dark, atmospheric interior, 2400w), `hero-alt-1.jpg`, `hero-alt-2.jpg` (for video generation)
  - `feature-floorplan.jpg`, `feature-catalog.jpg`, `feature-materials.jpg`, `feature-render.jpg`, `feature-ai.jpg`, `feature-editing.jpg`, `feature-pano.jpg`
  - `gallery-living-1..3.jpg`, `gallery-kitchen-1..3.jpg`, `gallery-wardrobe-1..3.jpg`, `gallery-office-1..3.jpg`, `gallery-commercial-1..3.jpg` (best 15+; ≥3 per category; if a category lacks matches, add candidate IDs and re-run)
  - `d2m-workshop-1.jpg`, `d2m-workshop-2.jpg`, `d2m-material.jpg`
  - `showcase-poster.jpg` (widest cinematic shot)
  - `about-studio.jpg`
- [ ] **Step 5: Commit** — `git add tools assets && git commit -m "feat: placeholder image and font assets (Pexels free license)"`

### Task 2: Generated videos

**Files:**
- Create: `tools/make_videos.sh`, `assets/video/hero-loop.mp4`, `assets/video/showcase-reel.mp4`, `assets/video/hero-poster.jpg`, `assets/video/showcase-poster.jpg`

**Interfaces:**
- Consumes: `assets/img/hero-main.jpg`, `hero-alt-1.jpg`, `hero-alt-2.jpg`, gallery images from Task 1.
- Produces: the two mp4s + posters referenced by `index.html` (Task 4). If ffmpeg is unavailable, produce ONLY posters and note it: the `<video>` markup in Task 4 already degrades to its poster/CSS Ken Burns fallback.

- [ ] **Step 1: Write `tools/make_videos.sh`** — slow-pan crossfade reels (Pexels license permits adaptation):

```bash
#!/usr/bin/env bash
set -euo pipefail
mkdir -p assets/video
seg() { # $1 in.jpg  $2 out.mp4 : 6s slow zoom-pan segment, 1920x1080
  ffmpeg -y -loop 1 -i "$1" -t 6 -filter_complex \
   "scale=2400:-2,zoompan=z='1.05+0.10*on/150':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=150:s=1920x1080:fps=25" \
   -an -c:v libx264 -pix_fmt yuv420p -preset medium -crf 22 "$2"; }
seg assets/img/hero-main.jpg  /tmp/h1.mp4
seg assets/img/hero-alt-1.jpg /tmp/h2.mp4
seg assets/img/hero-alt-2.jpg /tmp/h3.mp4
ffmpeg -y -i /tmp/h1.mp4 -i /tmp/h2.mp4 -i /tmp/h3.mp4 -filter_complex \
 "[0][1]xfade=transition=fade:duration=1:offset=5[a];[a][2]xfade=transition=fade:duration=1:offset=10" \
 -c:v libx264 -pix_fmt yuv420p -crf 22 assets/video/hero-loop.mp4
# showcase-reel: same recipe over 4 gallery images (pick 4 best) → assets/video/showcase-reel.mp4
seg assets/img/gallery-living-1.jpg  /tmp/s1.mp4
seg assets/img/gallery-kitchen-1.jpg /tmp/s2.mp4
seg assets/img/gallery-wardrobe-1.jpg /tmp/s3.mp4
seg assets/img/gallery-office-1.jpg  /tmp/s4.mp4
ffmpeg -y -i /tmp/s1.mp4 -i /tmp/s2.mp4 -i /tmp/s3.mp4 -i /tmp/s4.mp4 -filter_complex \
 "[0][1]xfade=transition=fade:duration=1:offset=5[a];[a][2]xfade=transition=fade:duration=1:offset=10[b];[b][3]xfade=transition=fade:duration=1:offset=15" \
 -c:v libx264 -pix_fmt yuv420p -crf 22 assets/video/showcase-reel.mp4
ffmpeg -y -i assets/video/hero-loop.mp4 -vframes 1 assets/video/hero-poster.jpg
cp assets/img/showcase-poster.jpg assets/video/showcase-poster.jpg
```

- [ ] **Step 2: Run** — `bash tools/make_videos.sh`. Expected: two mp4s, each 2–8 MB, plus posters.
- [ ] **Step 3: Verify** — `ffprobe -v error -show_entries format=duration,size assets/video/hero-loop.mp4` → ~16s; open each mp4 with `open` to eyeball smooth pan/crossfade.
- [ ] **Step 4: Commit** — `git add tools assets/video && git commit -m "feat: generate hero and showcase videos from stills"`

### Task 3: CSS/JS foundation + shared chrome

**Files:**
- Create: `css/style.css`, `js/main.js`, `tools/check.py`

**Interfaces:**
- Produces: design tokens; component classes `.nav`, `.nav__links`, `.nav--scrolled`, `.menu-toggle`, `.footer`, `.btn`, `.btn--primary`, `.btn--ghost`, `.container`, `.section`, `.section__eyebrow`, `.section__title`, `.section__lede`, `.reveal`, `.grid`; JS behaviors bound by `data-*` attributes: `data-counter`, `data-modal-open`, `data-modal`, `data-accordion`, `data-filter`, `data-lightbox`, `data-form-mock`. All page tasks consume these exact names.
- NOTE: invoke the `frontend-design:frontend-design` skill BEFORE writing this file; it may refine tints/type scale but must keep tokens' names and the dark+amber direction.

- [ ] **Step 1: Write `css/style.css` foundation** — tokens + base + chrome. Core (frontend-design pass finalizes exact ramp values):

```css
:root{
  --bg:#0B0B10; --bg-elev:#12121A; --bg-card:#15151f;
  --text:#EDEAE3; --text-dim:#A39FAE; --accent:#E8A34D;
  --accent-soft:rgba(232,163,77,.13); --line:rgba(237,234,227,.09);
  --radius:14px; --container:1180px;
  --font-display:"Fraunces",Georgia,serif; --font-body:"Sora",system-ui,sans-serif;
}
/* @font-face rules for each downloaded woff2 (weights per assets/fonts/source.css) */
body{background:var(--bg);color:var(--text);font-family:var(--font-body);}
```

Components: sticky `.nav` (transparent → `background:rgba(11,11,16,.85); backdrop-filter:blur(14px)` when `.nav--scrolled`), full-screen mobile overlay menu, `.footer` with 4 link columns, `.btn--primary` (amber, dark text, soft glow shadow), `.btn--ghost` (outline), `.section` rhythm (`padding:96px 0` desktop / `64px` mobile), `.section__eyebrow` (letterspaced amber smallcaps), `.section__title` (Fraunces, clamp(2rem,4.5vw,3.4rem)), `.reveal` (opacity/translate transition, disabled under `prefers-reduced-motion`), media-glow treatment (`border-radius:var(--radius); box-shadow:0 0 80px rgba(232,163,77,.10)`).

- [ ] **Step 2: Write `js/main.js`** — all behaviors, bound only when their elements exist:

```js
// nav scrolled state
const nav=document.querySelector('.nav');
addEventListener('scroll',()=>nav.classList.toggle('nav--scrolled',scrollY>24),{passive:true});
// mobile menu
document.querySelector('.menu-toggle')?.addEventListener('click',()=>document.body.classList.toggle('menu-open'));
// reveal on scroll (skip if prefers-reduced-motion)
const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('reveal--in')),{threshold:.15});
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
else document.querySelectorAll('.reveal').forEach(el=>el.classList.add('reveal--in'));
// counters: <span data-counter="1200000" data-suffix="+">
// animate 0→value over 1.4s on first intersection, locale-formatted
// modal: [data-modal-open="#id"] opens <dialog|div data-modal id>, Esc/backdrop closes, pauses video on close
// accordion: [data-accordion] toggles open class + max-height, one open at a time
// gallery filter: [data-filter="kitchen"] buttons toggle .is-hidden on [data-cat] cards
// lightbox: [data-lightbox] cards open overlay img w/ caption, prev/next arrows + keys
// form mock: [data-form-mock] preventDefault, swap form with .form-success node
```

(Write each commented behavior in full — they are small; total file ≤ ~180 lines.)

- [ ] **Step 3: Write `tools/check.py`** — walks the 7 html files, extracts `href/src` attrs, asserts every non-`http` reference resolves to an existing file, and every file in `assets/img`+`assets/video` (excluding `raw/`) is referenced somewhere; exits nonzero listing failures.
- [ ] **Step 4: Smoke-test** — create a throwaway `index.html` containing nav + one section + footer (real markup, replaced in Task 4); `open index.html`; verify fonts load (Fraunces headline), nav blur on scroll, mobile menu at 390px width.
- [ ] **Step 5: Commit** — `git add css js tools && git commit -m "feat: design tokens, shared chrome, interaction core"`

### Task 4: index.html

**Files:**
- Create: `index.html` (replaces smoke-test skeleton)

**Interfaces:**
- Consumes: Task 3 classes/data-attrs; `assets/video/hero-loop.mp4`, `showcase-reel.mp4`, images per manifest.

- [ ] **Step 1: Build the page** — sections in order, with this exact copy:

1. **Hero** — `<video class="hero__video" autoplay muted loop playsinline poster="assets/video/hero-poster.jpg"><source src="assets/video/hero-loop.mp4"></video>` under gradient overlay (`linear-gradient(180deg,rgba(11,11,16,.55),rgba(11,11,16,.92))`). If mp4 absent, container falls back to CSS Ken Burns on `hero-poster.jpg` (`@keyframes kenburns{from{transform:scale(1.05)}to{transform:scale(1.18) translate(-2%,-1%)}}` 28s alternate).
   - Eyebrow: `DESIGN · RENDER · MANUFACTURE`
   - H1: `Design any space in minutes. Render it in seconds.`
   - Lede: `Lumira is the designer application for furniture studios — photoreal 3D your clients approve on the spot, backed by files your factory can run.`
   - CTAs: `Book a demo` (`btn--primary`, → contact.html) · `▶ Watch the film` (`btn--ghost`, `data-modal-open="#film"`)
   - Trust row (placeholder): `★ 4.8 average rating` · `2,400+ studios` · `38 countries`
2. **Stats bar** (`data-counter`s): `1.2M+ designs created` · `8.4M renders delivered` · `120K catalog items` · `10s average render`
3. **Designer feature cards** — eyebrow `THE DESIGNER APPLICATION`, title `Everything a design studio presents with.` 5 cards (image / h3 / line / link):
   - 2D→3D Floor Planning — `Draw or import a plan, then step into it in 3D instantly.` → design.html
   - Drag-and-Drop Catalog — `120,000 furniture, cabinet and hardware items, placed live in the scene.` → design.html
   - Materials & Finishes — `Swap oak for walnut, matte for gloss — the whole room updates in real time.` → design.html
   - Photorealistic Rendering — `Client-ready 4K renders in seconds. 16K when it matters.` → rendering.html
   - AI Design Assist — `Auto-furnish, restyle or relight a room from a single prompt.` → rendering.html
4. **D2M band** — eyebrow `DESIGN TO MANUFACTURE`, title `Approved designs are already manufacturable.`, line `The moment a client says yes, Lumira has the numbers and the machine files ready.`; pipeline `Design → Quote → Order → Program → Produce` (5 inline steps, amber connectors); badge row `Cutlist · BOM · DXF · CIX · MPR · Beamsaw · CNC`; link `See how manufacturing works →` (d2m.html).
5. **Gallery preview** — 6 images (`gallery-*-1.jpg` of each category + one extra), title `Designed in Lumira.`, link `Browse the gallery →`.
6. **Video showcase** — title `From first sketch to final frame.`, `<video controls poster="assets/video/showcase-poster.jpg" src="assets/video/showcase-reel.mp4">` in a mock player frame (thin `--line` border, window dots).
7. **Testimonials** — 3 blockquotes (fictional): Priya N., Studio Principal — `Clients stopped asking to "see it finished." They already have.`; Marco B., Production Manager — `The cutlists and CNC programs match what my machines expect. That was the surprise.`; Elena K., Kitchen Retailer — `We quote in the first meeting now, not a week later.`
8. **Pricing teaser** — 3 mini-cards: Free `€0 — for trying ideas`; Professional `€49/seat/mo — for studios that present` (highlighted); Enterprise `Custom — for factories that produce`; link `Compare plans →`.
9. **CTA band** — `See your next project in Lumira.` + `Book a demo` btn. Then footer.

Film modal `#film` reuses showcase-reel.mp4.

- [ ] **Step 2: Verify** — `python3 tools/check.py` (only index exists → checker takes a file list argument); `open index.html`; check at ~1440px and ~390px: hero video plays, counters animate, modal opens/closes, all images render.
- [ ] **Step 3: Commit** — `git add index.html && git commit -m "feat: landing page"`

### Task 5: design.html + rendering.html

**Files:**
- Create: `design.html`, `rendering.html`

**Interfaces:**
- Consumes: `.feature-block` alternating pattern (define in style.css if not yet: media 55% / text 45%, `flex-direction:row-reverse` on `.feature-block--flip`), images `feature-*.jpg`.

- [ ] **Step 1: `design.html`** — page hero (eyebrow `DESIGN STUDIO`, title `Where every project starts.`, lede `Plan, furnish and style a space in one live 3D scene.`) then 4 alternating blocks, each with h3 + 2 sentences + 3 micro-bullets:
  1. **2D→3D floor planning** (`feature-floorplan.jpg`) — draw walls or import a plan; one keystroke to 3D. Bullets: `Import DXF or image underlays` · `Smart walls, doors and windows` · `True dimensions throughout`.
  2. **Drag-and-drop catalog** (`feature-catalog.jpg`) — place furniture, cabinetry and hardware live. Bullets: `120K-item library` · `Parametric cabinets that resize correctly` · `Your own catalog, ingested` .
  3. **Materials, finishes & lighting** (`feature-materials.jpg`) — swap surfaces and light setups in real time. Bullets: `Physically-based materials` · `Daylight and artificial presets` · `Finish-level pricing awareness`.
  4. **Real-time 3D editing** (`feature-editing.jpg`) — walk the space with the client, change it as they talk. Bullets: `First-person walkthrough` · `Live dimension edits` · `Instant style variants`.
  End: CTA band `Design one room in Lumira. You'll feel it.` + demo button.
- [ ] **Step 2: `rendering.html`** — hero (eyebrow `RENDERING & AI`, title `Show it like it's built.`) + 3 blocks:
  1. **Photorealistic rendering** (`feature-render.jpg`) — 4K in seconds, 16K for print/showroom. Bullets: `Cloud rendering, no GPU` · `Batch renders per room` · `Consistent studio lighting looks`.
  2. **360° panoramas** (`feature-pano.jpg`) — clients look around, not at. Bullets: `One-click pano from any camera` · `Shareable link, no app` · `Works on phones`.
  3. **AI design assist** (`feature-ai.jpg`) — describe the mood; Lumira proposes. Bullets: `Auto-furnish empty rooms` · `Restyle to a reference image` · `Relight for morning or evening`.
  End: CTA band `Render the room your client can't imagine yet.`
- [ ] **Step 3: Verify + commit** — `python3 tools/check.py design.html rendering.html`; open both, check alternation flips and mobile stacking; `git commit -m "feat: design studio and rendering pages"`.

### Task 6: d2m.html

**Files:**
- Create: `d2m.html` (+ small CSS additions: `.filepanel`, `.quote-card`, `.orders-table` — mock-UI components, dark app-window style: `--bg-elev` body, titlebar with three dots, `--line` borders, monospace file rows)

- [ ] **Step 1: Build page** — hero: eyebrow `DESIGN TO MANUFACTURE`, title `One design. Every machine file.`, lede `Everything downstream of the "yes" — quotes, orders and factory programs — comes straight from the model.`
  1. **Output files panel** — mock window titled `kitchen-aurora-v3 · outputs`, rows: `cutlist_aurora_v3.csv — Cutlist · optimized for beamsaw`; `bom_aurora_v3.pdf — BOM · panels, hardware, edging`; `drilling_aurora_v3.dxf / .cix / .mpr — Drilling programs`; `beamsaw_aurora_v3.saw — Beamsaw program · 91.4% yield`; `cnc_aurora_v3.nc — CNC program · nested`. Each row: mono filename, dim description, amber format badge.
  2. **Quote engine** block (`d2m-material.jpg` + mock `.quote-card`: line items Panels/Hardware/Edging/Labour with € placeholders, bold total) — copy: `The model knows its materials, hardware and finishes — so pricing is a lookup, not a spreadsheet afternoon.`
  3. **Order management** block — mock `.orders-table` (5 rows: order id, client, room, status chips Quoted/Confirmed/In production/Delivered) — copy: `Track every design from first quote to shop floor.`
  4. **Catalog ingestion & configuration** block (`d2m-workshop-2.jpg`) — copy: `Bring your own catalog — materials, hardware, parametric rules — and Lumira designs with the parts you actually build.` Bullets: `Import materials and hardware libraries` · `Parametric construction rules` · `Prices maintained in one place`.
  5. **Compatibility strip** — text badges: `DXF` `CIX` `MPR` `Beamsaw` `CNC post-processing` + line `Format families, not vendor lock-in.` (no machine-brand logos)
  6. CTA band `Bring a design. Leave with machine files.`
- [ ] **Step 2: Verify + commit** — checker + browser at both widths; `git commit -m "feat: design-to-manufacture page"`.

### Task 7: gallery.html

**Files:**
- Create: `gallery.html` (+ CSS `.gallery-grid` 3-col → 2 → 1, `.chip` filter buttons, `.lightbox` overlay)

- [ ] **Step 1: Build page** — hero: eyebrow `GALLERY`, title `Designed in Lumira.` Filter chips: `All · Living · Kitchen · Wardrobe · Office · Commercial` (`data-filter`). ≥15 cards: `<figure data-cat="kitchen" data-lightbox><img src="assets/img/gallery-kitchen-1.jpg" alt="…"><figcaption>Aurora kitchen — walnut & brass</figcaption></figure>` — write a distinct two-word project name + material caption per card.
- [ ] **Step 2: Verify + commit** — filters isolate categories, lightbox prev/next + Esc work, keyboard arrows work; checker; `git commit -m "feat: gallery with filters and lightbox"`.

### Task 8: pricing.html + contact.html

**Files:**
- Create: `pricing.html`, `contact.html` (+ CSS `.tier`, `.tier--featured`, `.compare-table`, `.faq`, form styles)

- [ ] **Step 1: `pricing.html`** — 3 tiers: **Free** €0 (`3 projects · 4K renders with watermark · community catalog`); **Professional** €49/seat/mo, featured, badge `Most popular` (`Unlimited projects · 4K/16K renders · panoramas · AI assist · quotes`); **Enterprise** Custom (`Everything in Professional · order management · catalog ingestion · cutlist/BOM · DXF·CIX·MPR · beamsaw & CNC programs · onboarding`). Comparison table, grouped rows — Design: projects, catalog, parametric cabinets; Rendering: 4K, 16K, panoramas, AI; Business: quotes, orders; Manufacturing: cutlist, BOM, drilling files, beamsaw, CNC (✓ / — cells). FAQ accordion, 6 Q&As: trial length (`14 days of Professional, no card`), catalog ingestion process, supported drilling formats (`DXF, CIX and MPR today; the post-processor is configurable`), render limits, seat licensing, data ownership (`your designs and catalogs stay yours`). CTA band.
- [ ] **Step 2: `contact.html`** — split layout: left = about blurb (`Lumira is built by people who have stood on both sides — the showroom and the shop floor.` + `about-studio.jpg`); right = demo form (`data-form-mock`): Name, Company, Email, Machines you run (text), Message, submit `Request a demo` → success node `Thanks — we'll be in touch within one business day.` Below: offices row (placeholder: `Bengaluru · Rotterdam · Toronto`).
- [ ] **Step 3: Verify + commit** — accordion single-open, form success state, table scrolls horizontally on mobile (`overflow-x:auto` wrapper); checker; `git commit -m "feat: pricing and contact pages"`.

### Task 9: Site-wide verification & polish

- [ ] **Step 1: Full checker** — `python3 tools/check.py` over all 7 pages: zero broken refs; zero orphaned assets; then delete `assets/img/raw/`.
- [ ] **Step 2: Browser pass** — every page at ~1440px and ~390px (use the `run` skill for screenshots if available, else `open` + manual): nav active state per page, no horizontal body scroll anywhere, media glow consistent, reveal animations fire once.
- [ ] **Step 3: Reduced-motion pass** — emulate `prefers-reduced-motion`; reveals/counters/kenburns render static.
- [ ] **Step 4: Fix findings, final commit** — `git add -A && git commit -m "chore: site-wide verification fixes"`.
