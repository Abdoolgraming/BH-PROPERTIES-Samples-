# PROMPT FOR GOOGLE AI STUDIO (BUILD MODE)
Copy everything below the line into AI Studio. Upload these files with it: the BH Properties logo, the Hutu Crest Estate price-list image, and any estate photos or survey layout you have.

---

## 1. ROLE AND GOAL

You are a senior front-end engineer and product designer. Build a complete, production-quality **real estate development website** for **BH Properties Ltd**, an Abuja property company.

The website must work like a modern "developments" platform where each project has its own page with live unit availability, floor plans, a 3D view, a 360° viewer, a video tour, a payment-plan calculator, a WhatsApp assistant, and a site-visit booking flow. Study the *kind* of experience offered by developer-sales platforms such as watsi.ai (a main "developments" landing page plus demo project pages that show floors, plans and sample availability). Match that level of functionality, but **design everything originally**. Do not copy any other company's code, text, images, logos or exact layout. All text, visuals and branding must be BH Properties' own.

Build in phases. After each phase, tell me what you built and what you need from me. Use clearly labelled **sample data** wherever real data is missing.

---

## 2. COMPANY FACTS (use exactly)

- **Company:** BH Properties Ltd
- **Registration:** RC 9636163
- **Tagline:** "More than properties. We build possibilities."
- **Office:** Suit SF9, 4th Floor, Los Angeles Mall, Ahmadu Bello Way, Mabushi, FCT, Abuja
- **Website:** www.bhpropertiesltd.com
- **Email:** bhpropertiesltd099@gmail.com
- **Phone / WhatsApp:** `[PHONE_NUMBER]` (configurable constant, one place in the code)
- **Social links:** `[FACEBOOK]`, `[INSTAGRAM]`, `[TIKTOK]` (configurable, hidden if empty)
- **What BH does:** sells land and homes in selected Abuja estates, with clear payment plans, guided site visits, a referral programme, and (planned) after-sales and property management support.
- **Tone of voice:** warm, clear, confident, plain English. No jargon. Short sentences.

### Current featured project: Hutu Crest Estate
| Type | Size | Price |
|---|---|---|
| Terrace duplex | 250 sqm | ₦6,500,000 |
| Semi-detached duplex | 300 sqm | ₦7,500,000 |
| Fully detached duplex (spacious) | 600 sqm | ₦12,500,000 |

- **Payment terms:** initial deposit of 50% and a non-interest payment plan for the balance.
- **Landmarks nearby:** Hutu Exclusive by Mshel and Aiben; Omnia Prime by Fool Stool.
- **Referral offer:** "Refer and earn 5%".
- **Approval badge:** show "FCDA approved" only as a small badge with a link/slot labelled `[APPROVAL_DOCUMENTS_LINK]` that BH fills in. Keep the badge text in a config so it can be switched off.
- Store all prices and terms in a data file, never hard-coded in components.

### Sample projects (clearly marked "Sample" until real data replaces them)
1. **Hutu Crest Estate** (real details above). Land and homes. 3D estate map.
2. **Sample Tower** (apartments): 8 floors x 4 units (A to D), types 1, 2 and 3-bedroom.
3. **Sample Villas**: "Coming soon" card.

---

## 3. BRAND AND DESIGN

- **Logo:** use the uploaded BH Properties logo in the header, footer and favicon (crop to the icon for the favicon).
- **Colours (sampled from the logo):** Indigo `#2E3192`, Blue `#0369A8`, light tint `#E6F0F8`, dark ink `#16183D`. Status colours: Available teal `#16A394`, Reserved amber `#E39A22`, Sold purple `#6A6FB0`. WhatsApp green `#1FA855` for chat buttons only.
- **Type:** a distinctive display font for headings (e.g. Bricolage Grotesque) and Inter for body text. Fixed type scale.
- **Style:** clean, modern, confident. Generous white space, rounded corners (10 to 18px), subtle shadows, one accent used consistently. Avoid generic gradient-purple "AI template" looks.
- **Light and dark themes:** full support using CSS variables, following the system setting, with a manual toggle.
- **Mobile first:** most visitors use phones in Nigeria. Everything must work at 360px width. Minimum tap target 44px. No horizontal scroll.
- **Motion:** purposeful and light (fade/slide on scroll, hover lifts). Respect `prefers-reduced-motion`.
- **Performance:** fast on mid-range Android phones and slow networks. Lazy-load images and 3D. Compress assets. Show skeletons while loading.

---

## 4. TECH STACK

- **React + Vite + TypeScript + Tailwind CSS**
- **react-router** for pages
- **Three.js via @react-three/fiber and @react-three/drei** for the 3D estate and 360° viewer
- **Framer Motion** for animation (optional)
- All project data in `/src/data/*.json` (or `.ts`) so non-developers can edit prices and statuses.
- No backend needed for phase 1. Forms must open **WhatsApp with a pre-filled message** and also save a copy to `localStorage` as a demo lead log. Design the code so a real backend (e.g. Firebase or Supabase) can be added later by replacing one `submitLead()` function.
- Clean folder structure, reusable components, typed data models, README with setup, how to edit data and how to deploy (Firebase Hosting, Netlify or Vercel).

---

## 5. PAGES AND SECTIONS

### 5.1 Home page (`/`) : "Developments" landing page
1. **Header** (sticky): logo, links (Developments, Video tour, Apartments, Book a visit, Refer and earn, FAQ), "Chat on WhatsApp" button, theme toggle, mobile menu.
2. **Hero:** headline "See your plot in 3D before you visit." Sub-text about exploring, checking prices and booking on WhatsApp. Two buttons: "Explore the estate" and "Book a site visit". Right side: a live, slowly rotating 3D estate (draggable).
3. **Feature strip (5 tiles):** Live availability, Floor plans, 360° interiors, Video tour, Booked visits.
4. **How it works (4 steps):** Choose a project, Explore in 3D and by video, Chat on WhatsApp, Book your visit. Each with a simple illustration or icon.
5. **Developments grid:** cards for each project (image or generated art, name, type, number of units, status chips, "View project" button). "Coming soon" card for the next project.
6. **Why buyers choose BH:** four cards: clear prices, simple payment plans, guided site visits, fair referral rewards. No invented statistics or testimonials.
7. **WhatsApp assistant demo:** a phone mockup with an animated sample conversation (enquiry, qualifying questions, suggestions, visit booked), labelled "Example conversation". Include a "Replay" button.
8. **Refer and earn:** explain the 5% offer and let the visitor type their name to generate a demo referral code (initials + 4 digits) with a "Copy my message" button.
9. **Book a site visit:** the booking form (see 6.6).
10. **FAQ:** accordion with 6 to 8 questions (how plans work, do I need to visit first, receipts, buying from abroad, referrals, are prices final, what documents are issued). Keep answers short and honest; do not invent legal claims.
11. **Footer:** logo, tagline, RC number, address, email, phone, social links, quick links, small note "Demo data shown where marked."

### 5.2 Project page template (`/developments/:slug`)
Used for Hutu Crest Estate and the Sample Tower. Sections in order:
1. **Project hero:** name, location line, key facts (types, sizes, from-price), badges (e.g. FCDA approved if enabled), buttons "Book a visit" and "Chat about this project".
2. **Gallery:** image carousel with swipe, thumbnails, fullscreen lightbox.
3. **Availability and selector** (varies by project type, see 6.1 and 6.2).
4. **Floor plans / unit types:** tabs per type with an SVG or image plan, size, bedrooms, bathrooms, price.
5. **360° tour:** panorama viewer (see 6.4).
6. **Video tour:** (see 6.5).
7. **Location and landmarks:** a stylised map or embedded static map image with markers for nearby landmarks (Hutu Exclusive by Mshel and Aiben, Omnia Prime by Fool Stool), plus access roads and transport notes. Leave coordinates in config as `[LAT, LNG]`.
8. **Payment plan calculator:** (see 6.3).
9. **Amenities and features list** (editable data).
10. **Progress updates** (see 6.7).
11. **Sticky bottom bar on mobile:** "Chat on WhatsApp" and "Book a visit".

### 5.3 Other pages
- `/refer` : full referral page and sign-up form.
- `/about` : company profile (use facts in section 2, plus placeholders for founder and team).
- `/contact` : address, email, phone, hours, WhatsApp button, embedded static map image.
- `/admin` (simple, protected by a configurable passcode, client-side only for the demo): see 6.8.
- A friendly 404 page.

---

## 6. FEATURES IN DETAIL

### 6.1 3D estate explorer (land and homes projects)
- Procedurally generated 3D layout from the data file: grid of plots with roads, a gate, trees and ground.
- Each plot is a box coloured by status (Available, Reserved, Sold). Sold plots show a small house, Reserved show a building frame, Available show a waving flag.
- Plot number labels on top of each plot.
- Controls: drag to rotate (horizontal), +/- zoom buttons, Top view toggle, Auto-rotate toggle. Touch-friendly. Page scroll must still work on mobile (use `touch-action: pan-y`).
- Hover lifts a plot; tap or click selects it and opens a details panel.
- **Status filter chips:** All, Available, Reserved, Sold. Non-matching plots fade.
- **Details panel:** plot number, status chip, size, dimensions, price, road access, and buttons "Ask about this plot" (WhatsApp with pre-filled message) and "Book a visit".
- Pause rendering when off-screen. Fall back to a static image and a plain list if WebGL is unavailable.
- The layout must be data-driven so BH can later provide the real survey (plot ids, sizes, coordinates) and the 3D updates automatically.

### 6.2 Apartment tower selector
- Floors listed top to bottom, units A to D per floor as coloured buttons by status, with a legend.
- Selecting a unit shows: floor plan (SVG with labelled rooms), type (1, 2 or 3-bedroom), floor, area, price, status, and WhatsApp and booking buttons.
- Price rises slightly per floor (rule in data file).
- Optional: a simple 3D tower view that highlights the selected floor.

### 6.3 Payment-plan calculator
- Inputs: unit/plot (pre-selected), deposit percentage slider (30 to 70%, default 50%), balance period buttons (3, 6, 12 months).
- Output: deposit amount, monthly amount, total. Use Nigerian Naira formatting (₦ and thousands separators).
- Label: "Illustration only. Final plan is agreed with BH in writing."
- The default for Hutu Crest Estate must reflect the real terms: 50% deposit, non-interest balance.
- Button: "Send this plan on WhatsApp".

### 6.4 360° interior viewer
- Equirectangular panorama viewer (drag to look, pinch/zoom, gyroscope optional on mobile).
- Room switcher chips (Living room, Bedroom, Kitchen).
- Until real panoramas exist, render a simple procedural 3D room and label it "Sample interior". Make it trivial to swap in image files placed in `/public/panoramas/`.

### 6.5 Video tour
- A **cinematic fly-through** of the 3D estate: camera moves along keyframes with captions (e.g. Aerial approach, The entrance, Main road, Available plots, Homes taking shape, Your next step).
- Player UI: big play button, play/pause, progress bar you can scrub, chapter chips, time display, captions.
- Also support an uploaded MP4/YouTube link: if `videoUrl` is set in the data file, show that player instead.

### 6.6 Booking and enquiry
- Fields: full name, phone/WhatsApp, interested in (project, plot or unit, or "any"), preferred day (next 6 days, Monday to Saturday as chips), preferred time (10:00, 12:00, 14:00, 16:00).
- Validation, clear error messages, loading and success states.
- On submit: save to `localStorage` lead log, show confirmation, and offer a "Send on WhatsApp" button with a pre-filled message. Do not claim the request was sent to BH unless it was.

### 6.7 Progress updates (Build Watch)
- A timeline/gallery per project: milestone bars (Site clearing, Roads, Drainage, Power, Fencing and gate, Show house) with status colour (On track, Slightly late, Delayed), dated photo cards and a short note. Sample data until BH supplies real updates.

### 6.8 Admin panel (simple, for phase 2)
- Passcode gate (configurable, client-side demo only; state clearly that real security needs a backend).
- Table of all plots/units with inline status change (Available, Reserved, Sold) and price edit. Changes update the website immediately (saved in `localStorage` for the demo).
- Lead log view with export to CSV.
- Export/import of the whole data file as JSON.

### 6.9 WhatsApp integration
- One helper `buildWhatsAppLink(message)` that uses `https://wa.me/<number>?text=<encoded>`.
- Floating WhatsApp button on all pages.
- Pre-filled messages mention the project, plot or unit, and price.

### 6.10 SEO, sharing and analytics
- Page titles, meta descriptions, Open Graph tags, sitemap, robots.txt, structured data (Organization, and `RealEstateListing` where suitable).
- Placeholders for Meta Pixel and Google Analytics IDs in config (disabled if empty), with events: `ViewProject`, `SelectUnit`, `StartBooking`, `SubmitLead`, `WhatsAppClick`.

---

## 7. DATA MODEL (start from this)

```ts
type Status = 'available' | 'reserved' | 'sold';

interface Project {
  slug: string; name: string; kind: 'land-homes' | 'apartments';
  tagline: string; location: string; isSample: boolean;
  badges: string[]; landmarks: string[];
  paymentTerms: { depositPercent: number; interestFree: boolean; balanceMonthsOptions: number[] };
  referralPercent: number;
  types: UnitType[]; units: Unit[]; gallery: string[];
  videoUrl?: string; panoramas?: { room: string; url: string }[];
  progress: Milestone[];
}
interface UnitType { id: string; name: string; sizeSqm: number; bedrooms?: number; bathrooms?: number; price: number; planSvg?: string }
interface Unit { id: string; typeId: string; status: Status; price: number; floor?: number; x?: number; z?: number; width?: number; depth?: number }
interface Milestone { name: string; status: 'on-track' | 'slightly-late' | 'delayed'; date: string; note: string; photos: string[] }
```

Create sample data for Hutu Crest Estate (20 plots mixed across the three types and statuses), the Sample Tower (32 units) and the Sample Villas placeholder.

---

## 8. CONTENT RULES

- Use only the facts in section 2. Where a fact is missing, show a visible `[PLACEHOLDER]` in the code config, not on the live page (hide empty items).
- **Do not invent** testimonials, awards, statistics, years in business, customer numbers or legal claims.
- Clearly mark all sample data as "Sample" on screen.
- Do not mention any other company, product or person by name on the website.
- Prices always in Naira, formatted `₦7,500,000`.

---

## 9. QUALITY BAR

- Lighthouse targets: Performance 85+, Accessibility 95+, Best Practices 95+, SEO 95+ on mobile.
- Keyboard accessible, visible focus states, proper labels, alt text, colour contrast AA in both themes.
- No console errors. Strict TypeScript. No unused code.
- Test at 360px, 768px and 1280px widths.
- Provide a README with: setup, how to change prices and statuses, how to add a new project, how to swap panoramas and videos, how to connect a backend later, and how to deploy.

---

## 10. HOW TO WORK

1. **Phase 1:** design system, header/footer, home page, developments grid, FAQ, WhatsApp helper.
2. **Phase 2:** project template, 3D estate explorer, details panel, filters, payment calculator.
3. **Phase 3:** apartment tower selector and floor plans, 360° viewer, video tour.
4. **Phase 4:** booking, referral, progress updates, admin panel, SEO and analytics.
5. **Phase 5:** polish, accessibility pass, performance pass, README.

At the end of each phase, list what is done, what is sample data, and what real information or images you need from me. Ask me for assets rather than inventing them.
