# RideX — Cinematic Scroll-Driven Coach Showcase

A luxury automotive-inspired, scroll-driven web showcase for **RideX** intercity coach travel. Built with **React 19**, **Vite 6**, **GSAP / ScrollTrigger**, and **Lenis** smooth scrolling.

---

## Key Features & Page Flow

The experience runs as a continuous, dark-to-light-to-dark scroll narrative synchronized between Lenis and GSAP ScrollTrigger:

1. **Floating Adaptive Navbar (`RideXNavbar`)**
   - Centered frosted capsule rail (`Home`, `The Coach`, `Architecture`, `Testimonials`) plus the signature dual-pill arrow-swap **Book Now** button (`.rx-swap-btn--nav`), where the circular arrow smoothly slides from right to left on hover/focus.
   - Transparent floating header with zero gradient strip; logo and pill contrast switch independently using live pixel position checks (`y = 42px` behind the navbar) so the wordmark stays legible across dark, white, and mid-slide frames.
   - Responsive mobile drawer (`<= 900px`) with numbered links (`01`–`04`), keyboard `Escape` support, and matching dual-pill CTA.

2. **Cinematic Hero (`#home` — `RideXHero`)**
   - Full-screen dark charcoal studio (`#050608`) with RideX yellow (`#FFC400`) highlights and single-line headline (`"Smart Bus Travel Solutions"`).
   - **Auto entrance**: On page load, the coach drives smoothly from right to center.
   - **Scroll-driven exit**: Scrolling accelerates the coach left off-screen with synchronized wheel rotation, compact under-tire smoke (`FogFireTransition`), and a jelly squash-and-stretch exit sweeping the hero headline left in lockstep with the bus.

3. **Editorial Welcome Slide (`#welcome` — `RideXWelcome`)**
   - Pure-white panel embedded inside the pinned hero stage that slides in right-to-left right behind the exiting hero bus and text.
   - Displays the 3/4 yellow coach and sweeping amber-gold SVG route curves first, then reveals the headline, dual-pill arrow-swap buttons (`Architecture`, `Book a seat`), and supporting copy on further scroll.

4. **The Coach (`#coach` — `RideXCoach`)**
   - Clean white studio stage highlighting the 3/4 coach framed by RideX's yellow/charcoal ribbon and three concise, vertical-ruled passenger highlights (`Comfort`, `Care`, `Pacing`).

5. **3D Wireframe Architecture (`#blueprint` — `RideXWireframeStory`)**
   - Split-screen pinned scroll story featuring progressive scroll-linked word illumination on the left white editorial column.
   - Right pinned dark panel with an angular notched left edge that scrubs `/videos/ridex-wireframe.mp4` (`240` frames, `960×1080`, H.264) smoothly forward and backward as the 3D wireframe coach recedes into depth.
   - The video is cleanly isolated at `public/videos/ridex-wireframe.mp4` so it can be replaced with any external MP4 without changing component code.

6. **Editorial Testimonials (`#testimonials` — `RideXTestimonials`)**
   - Pinned minimalist white review showcase (`+=250%` desktop, `+=180%` mobile) with a scroll-driven top progress rule and yellow leading dot.
   - Scrolling smoothly transitions between three stacked passenger quotes (`01 / 03` → `03 / 03`) with parallax drift on the oversized quote mark, staggered meta/star reveals, circular badge rotation, and synchronized step indicator bars.
   - Clicking `Prev`, `Next`, or any step bar smoothly scrolls via Lenis to that exact quote stop. Reduced-motion users receive a static interactive carousel fallback.
   - *Note*: Current quotes are illustrative sample copy clearly marked as `Sample Passenger Review` until replaced with real guest feedback.

7. **Architectural Footer (`#contact` — `RideXFooter`)**
   - Obsidian closing CTA band featuring the dual-pill **Book Now** arrow-swap button, **Back to top** control, and 4-column navigation grid.
   - Oversized **`RIDEX`** architectural wordmark (upright `Plus Jakarta Sans`) that performs a single staggered jelly jump (`ScrollTrigger` with `once: true`) when scrolled into view.

---

## Visual System & Typography

| Token / Role | Value |
| --- | --- |
| Primary Dark Background | `#050608` |
| Dark Surface | `#111319` |
| Light Studio Background | `#FFFFFF` |
| Primary Accent (RideX Yellow) | `#FFC400` |
| Dark Ink | `#0D0F14` |
| Light Ink | `#F5F5F5` |
| Muted Secondary Text | `#A5A5A5` / `#8F939C` |
| Typography | `Plus Jakarta Sans` (`400`–`800`, italic `800` for SVG brand mark) |

All UI text, numeric counters (`tabular-nums`), quote marks, and the footer wordmark use **Plus Jakarta Sans** loaded via Google Fonts in `index.html`.

---

## Tech Stack

- **Framework**: React 19 + Vite 6 (`@vitejs/plugin-react`)
- **Animation**: GSAP 3 (`gsap` + `ScrollTrigger`)
- **Smooth Scroll**: Lenis (`lenis`), synchronized via a single GSAP ticker in `src/scroll/ScrollController.js`
- **Icons**: `lucide-react`
- **Build Output**: ES2020 with `manualChunks` separating `gsap` + `lenis` into `motion`
- *Note*: `three` (`^0.172.0`) is listed in `package.json` from earlier exploration and is currently unused by the active components.

---

## Project Structure

```text
BUS WEBSITE/
├── index.html
├── package.json
├── vite.config.js
├── public/
│   ├── images/
│   │   ├── ridex-bus.png               # Side-profile transparent coach cutout
│   │   ├── ridex-bus-3quarter.png      # 3/4 transparent yellow coach visual
│   │   ├── ridex-wheel-front.png       # Front wheel layer for scroll rotation
│   │   └── ridex-wheel-rear.png        # Rear wheel layer for scroll rotation
│   └── videos/
│       └── ridex-wireframe.mp4         # 3D wireframe coach sequence (scrubbed on scroll)
└── src/
    ├── main.jsx                        # Entry point & global section CSS imports
    ├── app/
    │   └── App.jsx                     # Layout orchestration, active-section & navbar contrast tracker
    ├── scroll/
    │   └── ScrollController.js         # Lenis <-> GSAP ScrollTrigger unified ticker wrapper
    ├── utils/
    │   └── device.js                   # Viewport & prefers-reduced-motion helper
    ├── components/
    │   ├── hero/
    │   │   ├── RideXHero.jsx           # Pinned hero + embedded Welcome stage
    │   │   ├── RideXNavbar.jsx         # Floating frosted-pill navbar & mobile drawer
    │   │   ├── HeroContent.jsx         # Headline & supporting copy
    │   │   ├── BusVisual.jsx           # Layered coach & rotating wheel rig
    │   │   ├── FogFireTransition.jsx   # Low-lying under-tire smoke trail
    │   │   └── BusScrollAnimation.js   # Entrance, scroll exit, jelly text & contrast sync
    │   ├── welcome/
    │   │   └── RideXWelcome.jsx        # White editorial slide-in band
    │   ├── coach/
    │   │   └── RideXCoach.jsx          # White showcase with 3 passenger highlights
    │   ├── wireframe/
    │   │   └── RideXWireframeStory.jsx # Split-screen word emphasis + scrubbed MP4 panel
    │   ├── testimonials/
    │   │   └── RideXTestimonials.jsx   # Pinned scroll-driven testimonials deck
    │   └── footer/
    │       └── RideXFooter.jsx         # Closing CTA, nav columns & jelly RIDEX wordmark
    └── styles/
        ├── ridex-hero.css
        ├── ridex-welcome.css
        ├── ridex-coach.css
        ├── ridex-wireframe-story.css
        ├── ridex-testimonials.css
        └── ridex-footer.css
```

---

## Getting Started

### Prerequisites
- Node.js `18+` and npm

### Install & Run

```bash
npm install
npm run dev
```

The dev server starts on `http://localhost:5173` (`host: true` is enabled in `vite.config.js`).

### Production Build & Preview

```bash
npm run build
npm run preview
```

| Script | Description |
| --- | --- |
| `npm run dev` | Start Vite development server on port `5173` |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the built `dist/` bundle locally |

---

## Accessibility & Reduced Motion

- Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`) and ARIA labels / `aria-current` / `aria-live` updates across navigation, tabs, and testimonials.
- Full keyboard navigation (`Tab`, `Enter`, `Space`, and `Escape` to close the mobile menu drawer) with visible `:focus-visible` states.
- Respects `prefers-reduced-motion: reduce` across hero animations, pinned testimonials (graceful interactive carousel fallback), wireframe word highlights, and footer wordmark animation.

---

## Customization Notes

- **Swap the wireframe video**: Replace `public/videos/ridex-wireframe.mp4` with any H.264 MP4 encoded with frequent keyframes (`-g 6 -movflags +faststart`) for smooth bidirectional scroll scrubbing.
- **Update testimonials**: Edit the `TESTIMONIALS` array in `src/components/testimonials/RideXTestimonials.jsx` to replace the illustrative sample quotes with verified passenger reviews.
- **Package name**: `package.json` retains `"name": "verone-luxury-coach"` for continuity with the original project setup.
