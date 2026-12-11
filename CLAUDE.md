# welcometoladakh.com

Ladakh motorcycle-trip booking site. Owner: Shahid Parvez Khan.
**A business unit of Ladakh Vacation.** Based in **Leh, Ladakh** (not Srinagar —
Srinagar only appears as a *route start point*, e.g. "Srinagar to Manali").
Sells curated bike-tour packages; leads convert via WhatsApp and a booking flow.

Office: 1st Floor, D Manzil, Zangsti, Near Main Branch SBI Bank, Leh, Ladakh — 194101
Phone + WhatsApp: `+91 94199 99876` / `919419999876`

## Stack

- **Backend** — NestJS + Prisma + PostgreSQL, `localhost:3001`, global prefix `/api`
- **Frontend** — Next.js **16.2.4** (App Router) + Tailwind, `localhost:3000`
- **Root** — `~/Desktop/welcometoladakh/` (`backend/` + `frontend/`) — single git monorepo.
  Remote: `github.com/ladakhvacationofficial-crypto/ladakh-bike` (**private**).
  (An earlier note said the root was `~/Desktop/ladakh-bike/` — that is the repo
  name, not the local folder.)

### Deployed (production)
- Frontend → **Vercel** (root dir `frontend`)
- API → **Render** (root dir `backend`; free tier sleeps after ~15 min idle)
- DB + file storage → **Supabase**. Connect via the **session pooler**
  (`aws-1-ap-northeast-2.pooler.supabase.com:5432`); the direct `db.<ref>…` host is
  IPv6-only and unreachable. `@` in the password must be `%40`-encoded.
- Uploads go to Supabase Storage in production, local disk in dev.

Prisma, not TypeORM. Use `this.prisma.package`, `findUnique` — not `findOne`.
Package `id` is Int. **Booking `id` is Int too** (an earlier note said uuid — that
was wrong and caused 500s; always `Number(id)` on route params).

Admin credentials live **only** in Render env vars (`ADMIN_USERNAME`,
`ADMIN_PASSWORD`, `ADMIN_JWT_SECRET`) — never commit them here.

Contact details are centralised in `frontend/lib/siteData.tsx` (`SITE.*`).
Do NOT make the phone/WhatsApp env-overridable: a stale `NEXT_PUBLIC_WHATSAPP`
in Vercel silently shadowed the correct value once already.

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

1. ~~**Photo upload is broken.**~~ **Fixed in `b5dc6b3`; verified end to end 2026-12-12.**
   There was never a multer/static path mismatch — writes and reads both resolve to
   `<cwd>/uploads`. Corrections to the old note:
   - Static serving is **`ServeStaticModule` in `app.module.ts`** (`serveRoot: '/uploads'`),
     *not* `app.useStaticAssets` in `main.ts`. `main.ts` only *logs* the path.
   - The `/api` global prefix does **not** apply to it: `/uploads/<file>` serves,
     `/api/uploads/<file>` 404s.
   - The actual original cause was the frontend persisting the relative `url` instead
     of the absolute `fullUrl` — a bare `/uploads/…` resolves against the *frontend*
     origin (:3000), not the API (:3001). Admin pages now prefix `STATIC`.

   Verified against the real `UploadController`: authed POST → 200 + file written,
   served back as `image/png`; unauthed/bad token → 401; non-image → 400.
   Debug endpoint: `GET /api/upload/list` (admin token required).
   **Production hardening added:** if `NODE_ENV=production` and
   `SUPABASE_URL`/`SUPABASE_SERVICE_KEY` are unset, uploads are now **rejected** and
   an error is logged at boot. Previously it silently fell back to Render's ephemeral
   disk and returned `http://localhost:3001/…` URLs, which the admin UI then wrote
   onto the package record permanently.
   `PUBLIC_URL` sets the dev disk-mode URL base (defaults to `http://localhost:3001`);
   it is **not** listed in `backend/.env.production`.
2. ~~**Booking flow does not exist.**~~ **Already built; audited 2026-12-12.**
   "Book Now" (sidebar + sticky mobile bar in `PackageDetailClient.tsx`) links to
   `/packages/[slug]/book` → `components/package/BookingClient.tsx`
   (react-hook-form + zod). Two paths:
   - **Fixed departure selected** → `POST /api/reservations` takes an *atomic* seat
     hold inside a transaction, returns a `WTL-Rxxxx` reference, holds for
     `HOLD_MINUTES` (45), and mirrors the lead into `Booking` as `qualified`.
   - **No departure** → `POST /api/bookings` records an enquiry lead.

   Deep-linkable via `?departureId=`. Guests re-open a hold through
   `GET /api/reservations/ref/:reference`.

   **No online payment capture — by design.** The success screen tells the rider the
   Leh desk will send UPI / SBI transfer instructions for the deposit, and `Payment`
   rows are recorded manually by admin (`method: cash|upi|bank|card|razorpay`).
   Online card/UPI capture would be net-new work, not a gap in this flow.
3. **Deployment never executed.** Config is written in `DEPLOY.md`, untested.
   (That file now documents Vercel + Render + Supabase; the old "nginx + PM2" note
   was superseded by `b5dc6b3`.)
4. Next.js "1 Issue" dev-indicator — currently *suppressed*, not diagnosed:
   `next.config.ts` sets `devIndicators: false`. The underlying cause is unknown.
5. Package cards need real photography.
6. **Rider-tier logic is duplicated front and back, with different coverage.**
   `backend/src/reservations/departure-metrics.ts → resolveRiderOptions()` handles three
   `bikeOptions` shapes: `{ riderModes: [...] }`, an array carrying `key`/`riderType`,
   and a bare-array fallback. `BookingClient.tsx` re-implements the same idea but only
   handles the array-with-`totalPrice` case. Both *seeded* shapes happen to agree, so
   nothing is broken today — but a `{ riderModes: [...] }` package would show riders a
   single fabricated "Dual Rider" tier at `discountedPrice` while the API prices from
   the real tiers. Fix by serving tiers from the API instead of re-deriving them.
7. `ToggleInterestDto.riderMode` still uses a hardcoded
   `@IsIn(['dual','solo','byob','suv','standard'])`. Harmless now (no pricing), but a
   package with a custom tier key would 400 on "show interest" while succeeding on
   reservation. Left alone deliberately — relaxing it needs the same package-aware
   check the reservation path now has.

## Conventions

- Windows machine, Git Bash. `$USERPROFILE` = `C:\Users\User` (capital U).
- `sed` has failed silently here before — prefer rewriting whole files over targeted edits
  on config and layout files.
- `mkdir -p` before writing into any directory.
- Site header is 64px fixed. Sticky sub-navs need `top-16`; scroll offsets must add both heights.
- Reference competitor for package-page architecture: JustWravel.

## Working style the owner asked for

Be direct and blunt. Skip hedging. If an idea has a hole, say so plainly.
He would rather hear a problem now than after launch.
