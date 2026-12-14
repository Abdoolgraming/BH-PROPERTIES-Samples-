# BH Properties Ltd — Official Web Platform

Real estate development website and interactive estate explorer for **BH Properties Ltd** (`RC 9636163`), Abuja, Nigeria.

> *"More than properties. We build possibilities."*

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Type-check:

```bash
npm run lint
```

## Key Configuration (`src/config/siteConfig.ts`)

All configurable business constants live in `src/config/siteConfig.ts`:

- `PHONE_NUMBER`: Set your official Nigerian WhatsApp/phone number (e.g. `"2348012345678"`).
- `SOCIAL_LINKS`: Populate `facebook`, `instagram`, and `tiktok` URLs when ready (hidden automatically while empty).
- `APPROVAL_BADGE`: Toggle `enabled` or update `documentsLink` from `[APPROVAL_DOCUMENTS_LINK]` to your live document link.
- `HUTU_COORDINATES`: Replace `[LAT]` and `[LNG]` with verified coordinates for Hutu Crest Estate.
- `ANALYTICS_CONFIG`: Add Meta Pixel ID or GA4 Measurement ID if tracking is desired.
- `ADMIN_PASSCODE`: Change the default `/admin` demo console passcode (`BH2026`).

## Editing Prices, Unit Statuses & Projects

1. **Quick browser-local editing:** Open `/admin`, enter the passcode, adjust any plot or unit status (`Available`, `Reserved`, `Sold`) or Naira price, and click **Export JSON**.
2. **Permanent source updates:** Update `INITIAL_PROJECTS` in `src/data/projects.ts` (or paste your exported JSON units into `src/data/projects.ts`).

## Swapping Real Photos, Video & 360° Panoramas

- **Gallery Images:** Replace entries in `project.gallery` inside `src/data/projects.ts` with paths under `/public/images/...`.
- **Estate Drone / Video Tour:** Set `project.videoUrl` in `src/data/projects.ts` (supports `.mp4`, YouTube, or Vimeo embeds). While empty, a 6-chapter interactive 3D tour plays automatically.
- **360° Interior Panoramas:** Set `room.url` inside `project.panoramas` to equirectangular `.jpg` paths (e.g. `/panoramas/living.jpg`). While empty, a procedural 3D sample interior loads.

## Connecting a Real Lead Backend

`submitLead()` in `src/utils/whatsapp.ts` is isolated in a single async helper currently saving to `localStorage`. Replace its storage call with a `fetch('/api/leads', ...)` or Firebase/Supabase write when moving to production database storage.

## Deployment

Deploy the built `dist/` folder directly to **Firebase Hosting**, **Netlify**, or **Vercel** with SPA rewrite rules pointing all routes to `/index.html`.
