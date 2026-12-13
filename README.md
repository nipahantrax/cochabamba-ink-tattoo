# Cochabamba Ink Tattoo Studio

Official web application for **Cochabamba Ink Tattoo Studio** (Calle Baptista #S0111, Cochabamba, Bolivia), led by Master Tattoo Artist & Founder **Elvis Sossa** alongside resident artists **Manalii**, **Paul Cadena ("Escribe")**, **Claudio**, and Body Piercer & Nurse **Iveth**.

**Production URL:** https://cochabambainktattoo.vercel.app

## Tech Stack

- **Framework:** React 19 + TanStack Start / TanStack Router + Vite 8 + Nitro
- **Styling:** Tailwind CSS v4 + custom crimson/gold/obsidian design tokens (`src/styles.css`)
- **3D Digital Magazine:** `page-flip` with procedural Web Audio page-turn sound
- **Media Optimization:** 100% WebP normalized artist cutouts (`720x1021`), WebP portfolio assets, and preloaded hero portraits for instant mobile/tablet transitions
- **Testing:** Vitest + React Testing Library

## Architecture & Folder Structure

```text
src/
├── assets/
│   ├── artists/           # Normalized 720x1021 WebP hero cutouts & 600x600 studio avatars
│   ├── works/             # Optimized WebP portfolio pieces per artist
│   └── ...                # Studio & personal brand marks
├── components/
│   ├── dossier/           # DossierFlipbook.tsx — 45-page 3D open-spread digital magazine
│   ├── gallery/           # ArtistGalleryCarousel.tsx — 3D coverflow gallery with video support
│   ├── hero/              # HeroSection.tsx — Interactive artist stage, swipe & image preloader
│   ├── layout/            # Navbar.tsx — Fixed navigation bar & studio emblem
│   ├── sections/          # StudioSections.tsx — Profile, interview, chronology, awards, store & footer
│   └── ui/                # Reusable shadcn/Radix UI primitives
├── data/
│   └── elvis-sossa.ts     # Structured studio, artist roster, portfolio, interview & dossier data
├── hooks/                 # Custom React hooks
├── lib/                   # Shared utilities and error reporting helpers
├── routes/                # TanStack Router file-based routes (__root.tsx, index.tsx)
├── test/                  # Vitest test suite and setup
└── types/
    └── studio.ts          # Domain TypeScript interfaces and union types
public/
├── dossier/               # 45 verified WebP pages of Elvis Sossa's official trajectory book
└── videos/                # Lightweight muted looping reels (e.g. paul-reel.mp4)
```

## Development Scripts

```bash
npm install        # Install dependencies
npm run dev        # Start local development server
npm run test       # Run Vitest suite
npm run build      # Build client + Nitro SSR production bundle
```

## Deployment

Deployed to production on Vercel (`cochabambainktattoo.vercel.app`) via `vercel deploy --prod`.
