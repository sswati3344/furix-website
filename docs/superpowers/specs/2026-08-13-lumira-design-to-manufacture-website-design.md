# Lumira — Designer Application Website with D2M Capabilities (Mockup)

**Date:** 2026-08-13
**Status:** Approved design, pending implementation plan

## Overview

A full multi-page marketing website mockup for a 3D interior/furniture **designer application** that also carries end-to-end design-to-manufacture (D2M) capabilities:

- **Primary emphasis (the product story):** the designer application — floor planning, 3D room design, drag-and-drop catalog, materials & finishes, photorealistic rendering, 360° panoramas, AI assist — detailed as richly as competitor sites present theirs.
- **Secondary emphasis (demonstrated capability):** quotes from designs, order management, catalog ingestion/configuration, and factory outputs — cutlist, BOM, drilling files (DXF, CIX, MPR), beamsaw optimization, CNC programs.

Structural inspiration comes from archisketch.com and coohom.com (hero → features → workflow → gallery → pricing → social proof). **No content, imagery, video, or copy is copied from either site**, and no other application's screens are shown — every mock UI depicts Lumira itself. All branding, media, stats, and testimonials are **placeholders** the owner will replace before launch.

## Audience & Positioning

- **Audience:** furniture and cabinet manufacturers, kitchen & wardrobe studios, joinery shops, and their designers/dealers.
- **Positioning:** a designer application first — "Design any space in minutes, render it in seconds" — with the closing beat: *and every approved design is already manufacturable.*
- **Primary CTA:** Book a demo / Start free. Secondary: Watch the film (video modal).

## Brand (placeholder)

- **Name:** Lumira
- **Palette:** near-black base `#0B0B10`, soft off-white text, warm amber/copper accent (≈`#E8A34D`) evoking warm interior light against darkness. Subtle glow treatments around media. Exact tokens finalized during the frontend-design pass.
- **Typography:** self-hosted (woff2 in `assets/fonts/`) — one expressive display face + one clean grotesque body face, chosen during the frontend-design pass. System-stack fallbacks.
- **Tone:** confident, cinematic, precise. Short lines. Manufacturing vocabulary used accurately where it appears (cutlist, BOM, DXF, CIX, MPR, beamsaw, nesting, CNC).

## Tech Stack

- Static HTML/CSS/vanilla JS. No frameworks, no build step.
- One shared stylesheet `css/style.css`; one shared script `js/main.js`.
- Opens directly from the filesystem in any browser; hostable on any static host.
- All media local under `assets/` so the site works offline.

## Site Map

```
index.html      Home / landing (design-first)
design.html     Design Studio — planning, catalog, materials
rendering.html  Rendering & AI — visuals, panoramas, AI assist
d2m.html        Design to Manufacture — quotes, orders, catalog ingestion, factory files
gallery.html    Render gallery
pricing.html    Plans & FAQ
contact.html    About / demo request
```

Shared sticky nav (glassy dark blur): logo wordmark · Design · Rendering · Manufacture · Gallery · Pricing · Contact · [Book a demo] button. Mobile: hamburger → full-screen overlay menu.

Shared footer: 4 link columns (Product, Company, Resources, Legal — placeholder links), tagline, social icons, copyright.

## Page Designs

### index.html — Home (design-first)

1. **Hero** — full-bleed looping background video (dark cinematic interior) under a dark gradient overlay; design-first headline ("Design any space in minutes. Render it in seconds."); dual CTA (Book a demo / Watch the film → video modal); placeholder rating badges row.
2. **Stats bar** — 4 animated counters (designs created, renders delivered, catalog items, average render time). Placeholder numbers.
3. **Designer feature cards** — 5 cards on the design experience: 2D→3D Floor Planning, Drag-and-Drop Catalog, Materials & Finishes, Photorealistic Rendering, AI Design Assist. Each with image, blurb, link to its detail page.
4. **D2M section** — one strong section: "Approved designs are already manufacturable." Short pipeline line (Design → Quote → Order → Program → Produce) and file-format badges (Cutlist · BOM · DXF · CIX · MPR · Beamsaw · CNC), linking to d2m.html.
5. **Gallery preview** — strip of 6 renders linking to gallery.html.
6. **Video showcase** — one large inline video block with poster + play.
7. **Testimonials** — 3 placeholder quotes with clearly generic fictional names/roles.
8. **Pricing teaser** — 3 tier cards summarized, linking to pricing.html.
9. **Final CTA band** — headline + demo button.

### design.html — Design Studio

Competitor-level detail on the core designing experience. Alternating media/text blocks:

1. **2D→3D floor planning** — draw or import a floor plan, switch to 3D instantly.
2. **Drag-and-drop catalog** — furniture, cabinetry, hardware placed live in the scene.
3. **Materials, finishes & lighting** — swap surfaces and light setups in real time.
4. **Real-time 3D editing** — walk the space, adjust dimensions, parametric cabinets.

Each block: image or video slot + heading + 2–3 sentences + micro-feature bullets. Ends with CTA band.

### rendering.html — Rendering & AI

1. **Photorealistic rendering** — quality story (4K/16K placeholder claim), before/after style block.
2. **360° panoramas** — immersive client presentations.
3. **AI design assist** — styling suggestions, auto-furnishing, smart lighting.

Same alternating block pattern; ends with CTA band.

### d2m.html — Design to Manufacture (single consolidated page)

Demonstrates the capability set without dominating the site:

1. Hero statement: "One design. Every machine file."
2. **Output files panel** — stylized mock Lumira UI panel listing generated outputs with format badges: Cutlist (CSV/PDF), BOM, Drilling (DXF · CIX · MPR), Beamsaw program, CNC program. Original HTML/CSS, styled as a dark app window.
3. **Quote engine** — design → priced quote instantly (mock quote card UI).
4. **Order management** — mock dashboard table UI.
5. **Catalog ingestion & configuration** — materials, hardware, parametric rules (mock import flow).
6. Machine compatibility strip — generic format-family badges (DXF, CIX, MPR, beamsaw, CNC post-processing). No real machine-brand logos.
7. CTA band.

### gallery.html

Filterable grid, ~18 images. Filters: All · Living · Kitchen · Wardrobe · Office · Commercial. Click → lightbox with caption and prev/next. Vanilla JS.

### pricing.html

3 tier cards (Free / Professional / Enterprise — placeholder prices), highlighted middle tier, feature comparison table (rows grouped: Design, Rendering, Business, Manufacturing), FAQ accordion (6 questions). CTA band.

### contact.html

Short about blurb, demo-request form (name, company, email, machines used, message — **non-functional mock**, submit shows a success state via JS only), placeholder office locations row.

## Interactions (js/main.js)

- Sticky nav background on scroll; mobile menu toggle.
- Scroll-reveal animations (IntersectionObserver, CSS transitions; respects `prefers-reduced-motion`).
- Animated stat counters on first view.
- Gallery filter + lightbox.
- FAQ accordion.
- Video modal for hero "Watch the film".
- Mock form success state.

## Media Strategy

- **Images (~30):** free-license stock from Pexels — interiors, kitchens, wardrobes, offices, plus a few workshop/CNC shots for d2m.html. Downloaded at reasonable web sizes into `assets/img/`.
- **Videos (2–3):** free-license Pexels stock — one dark cinematic interior loop for the hero, one for the showcase block. Compressed sizes into `assets/video/`. Poster images provided; videos muted, looped, `playsinline`.
- Every media slot is a clearly structured `<img>`/`<video>` with descriptive filenames so the owner can swap in real product renders and demo videos before launch.
- Nothing sourced from archisketch.com or coohom.com.

## Out of Scope

- No backend, no real form submission, no CMS, no analytics.
- No real pricing, stats, testimonials, or logos — all placeholder.
- No academy/resources page (deferred).
- No multilingual support.

## Verification

- Open every page in the browser; screenshot at desktop (~1440px) and mobile (~390px) widths.
- All nav/footer/internal links resolve; all images and videos load from local assets.
- Interactions checked: menu, filters, lightbox, accordion, counters, video modal, form mock.
- `prefers-reduced-motion` disables reveal animations.
