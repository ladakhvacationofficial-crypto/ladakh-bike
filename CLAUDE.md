# welcometoladakh.com

Ladakh motorcycle-trip booking site. Owner: Shahid Parvez Khan, Srinagar.
Sells curated bike-tour packages; leads convert via WhatsApp and a booking flow.

## Stack

- **Backend** — NestJS + Prisma + PostgreSQL, `localhost:3001`, global prefix `/api`
- **Frontend** — Next.js 15 (App Router) + Tailwind, `localhost:3000`
- **DB** — `ladakh_db`, 5 packages seeded
- **Root** — `~/Desktop/ladakh-bike/` (`backend/` + `frontend/`)

Prisma, not TypeORM. Use `this.prisma.package`, `findUnique` — not `findOne`.
Package `id` is Int. Booking `id` is String (uuid).

Admin: `shahid` / `falcontrails2024`. JWT secret `falcon-trails-admin-secret`.
WhatsApp: `919906000000`.

## Design system

Colours — ink `#0A0E1A` · cobalt `#0F3DDE` · saffron `#E8A33D` · turquoise `#1BA8B5` · bone `#F5F2ED`
Type — Fraunces (display, h1/h2) + Inter (body). Prices use tabular numerals.
Motion — one easing curve everywhere: `cubic-bezier(.16,1,.3,1)`, durations 150/300/600ms.

**Hard rules the owner has stated repeatedly:**
- No emoji as UI icons. No cartoonish art, clip-art, or illustration. Photography or nothing.
- Keep the existing page structure. Colour, type, spacing, motion are fair game; layout is not.
- Prayer flags: rejected twice historically, but the owner reversed this on 2026-07-24 and
  explicitly asked for them on the lead-capture form. A tasteful bunting now lives in
  `components/home/LeadCTA.tsx` (class `.ltx-flag-sway`; do NOT use `.ltx-flags`, which is
  force-hidden). Keep them restrained — no cartoon/clip-art execution.

## How the skin works

Two files carry all styling added on top of the original components:

- `frontend/app/design-skin.css` — palette remap (overrides Tailwind utilities in place),
  type, motion, and every `.ltx-*` class. Appended in versioned blocks marked
  `SKINV2` … `SKINV6`. Check for the marker before appending more.
- `frontend/components/fx/MotionFX.tsx` — client component injecting scroll reveal,
  the altitude gauge, live weather chip, sound chip, festival marquee, hero photo layer,
  and the rotating headline destination. Cleans up on unmount. Skips `/admin`.
- `frontend/components/fx/BikeLoader.tsx` — first-visit-per-session loading curtain.
- Both mounted from `frontend/components/layout/ClientWrapper.tsx`.

`.bak-v2` … `.bak-v6` backups sit beside each file. Restore those to roll back.

**Signature element:** an altitude gauge pinned to the left edge — a BRO-style yellow
milestone board showing metres, and a saffron bike that climbs a vertical rail from
Srinagar 1,585 m to Khardung La 5,602 m as the page scrolls. This is the one bold
thing on the page. Keep everything around it quiet.

## Assets

- `frontend/public/images/hero.jpg` — hero photo. Probed on load; if absent the
  original gradient shows and nothing breaks.
- `frontend/public/audio/enfield-idle.mp3` — engine clip for the opt-in "Hear the 350"
  chip. **Not yet supplied.** Must be licensed.
- Package cards still render gradient placeholders. Real photography is the single
  highest-value improvement left.

## Known state

Working: homepage, package detail page (desktop scroll-spy + mobile tabs, JustWravel
architecture), package listing, admin panel (dashboard / packages / bookings / photos),
itinerary editor, WhatsApp lead capture, enriched day-by-day itinerary copy for three packages.

## Open issues

1. **Photo upload is broken.** Admin uploads save but images render broken on both
   admin and frontend. Path mismatch between where multer writes and where NestJS
   serves static assets. `main.ts` uses `app.useStaticAssets(join(process.cwd(),'uploads'))`
   and the upload controller targets the same path, but this was never confirmed working.
   Debug endpoint: `GET /api/upload/list`. **Fix this first** — nothing else matters
   until real photos can be added.
2. **Booking flow does not exist.** "Book Now" leads nowhere. No booking or payment page.
3. **Deployment never executed.** Config is written in `DEPLOY.md` (nginx + PM2), untested.
4. Persistent Next.js "1 Issue" dev-indicator, undiagnosed.
5. Package cards need real photography.

## Conventions

- Windows machine, Git Bash. `$USERPROFILE` = `C:\Users\user`.
- `sed` has failed silently here before — prefer rewriting whole files over targeted edits
  on config and layout files.
- `mkdir -p` before writing into any directory.
- Site header is 64px fixed. Sticky sub-navs need `top-16`; scroll offsets must add both heights.
- Reference competitor for package-page architecture: JustWravel.

## Working style the owner asked for

Be direct and blunt. Skip hedging. If an idea has a hole, say so plainly.
He would rather hear a problem now than after launch.
