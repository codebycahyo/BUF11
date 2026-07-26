# BUF 2026 — Bamsayota University Fair

A premium, production-ready event website for the Bamsayota University Fair 2026.
Built to feel like a world-class digital-agency product: editorial typography,
soft aurora gradients, tasteful motion and flawless responsiveness.

## Tech stack

- **Next.js 15** (App Router) + **React 19**
- **TypeScript** (strict)
- **Tailwind CSS** design system with custom brand tokens
- **Framer Motion** for scroll reveals, magnetic buttons & page motion
- **Lenis** smooth scroll
- **Embla Carousel** ready, **Lucide** icons
- Fonts: **Fraunces** (display serif) + **Inter** (UI) via `next/font`

## Pages

| Route | Description |
| --- | --- |
| `/` | Homepage — hero, stats, B.E.A.M mascot, schedule, gallery, FAQ |
| `/directory` | Filterable university directory with live search |
| `/directory/[slug]` | University profile — majors, scholarships, eligibility checker |
| `/archive` | "A decade of excellence" legacy timeline |
| `/gallery` | Filterable visual gallery |
| `/sponsors` | Partnership tiers, audience reach & media kit |
| `/register` | Interactive registration flow |

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
```

## Build & deploy

```bash
npm run build
npm run start
npm run lint
```

Zero-config deploy to **Vercel** — push to a repo and import, or run `vercel`.

## Design system

Brand tokens live in `tailwind.config.ts` (colors `iris` / `violet`, shadows,
gradients) and `app/globals.css`. All imagery is rendered with CSS gradients and
inline SVG (the neon owl mascot, B.E.A.M) so the site stays image-light and fast.

## Accessibility & SEO

Semantic HTML, keyboard-navigable menus, visible focus rings, skip-link,
`prefers-reduced-motion` support, JSON-LD `EducationEvent` schema, dynamic
`sitemap.xml`, `robots.txt` and an Open Graph image.
