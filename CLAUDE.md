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

**It happened again, and it was live until 2026-12-12.** `components/ui/WhatsAppFAB.tsx`
read `process.env.NEXT_PUBLIC_WHATSAPP` in spite of this rule, and Vercel held
`" 919622955386"` — wrong number, leading space — so the floating WhatsApp button on
**every page** of production pointed at `https://wa.me/ 919622955386`. That number
appears nowhere in the repo. Fixed to read `SITE.whatsapp`; four other files that
hardcoded the number as a literal (`packages/page.tsx`, `EnquiryModal.tsx`,
`PackageDetailClient.tsx`, `MobileBottomNav.tsx`) now use `SITE.whatsapp` too.
**Every** site-contact link must come from `SITE` — never env, never a literal.
The admin pages' `wa.me/${b.phone}` links are different: those are *customer* numbers
and are correct as they are.

## Design system

Colours — ink `#0A0E1A` · cobalt `#0F3DDE` · saffron `#E8A33D` · turquoise `#1BA8B5` · bone `#F5F2ED`
**Flame `#DA4D19` — the logo's own colour, added 2026-12-12.** Sampling `public/logo.png`
(576×300) gives ink `#121D22` 26.5%, **`#DA4D19` 13.5%**, `#0E171A` 9.5%, `#F8F7F0` 7.1%.
The brand vermilion was absent from the design system, which instead ran saffron `#E8A33D`
and a third orange `#FF6B35`. `climate.css` declares a `--flame-*` ramp and points
`--accent` at it. Cobalt stays the primary action colour: `#1B4FE4` is inline-styled
across 20+ non-admin files, so recolouring it is a refactor, not a design change.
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

Styling added on top of the original components lives in these files:

- `frontend/app/design-skin.css` — palette remap (overrides Tailwind utilities in place),
  type, motion, and every `.ltx-*` class. Appended in versioned blocks. **The markers
  present are `SKINV2`–`SKINV9`, `SKINV11`, `SKINV12`** (there is no V10). Check for the
  marker before appending more. The doc said "`SKINV2` … `SKINV6`" until 2026-12-12 and
  was six versions stale — re-grep rather than trusting this line.
- `frontend/app/climate.css` — **added 2026-12-12.** The climate theme engine's tokens:
  the `--flame-*` ramp sampled from `public/logo.png`, a `--stone-*` ramp, and the
  ambient tokens (`--sky-*`, `--alpenglow`, `--sh-hue/sat/lum`, `--glow`, `--haze`,
  `--grain-a`) that the `html[data-sky]` and `html[data-season]` blocks retune. Two
  fixed wash layers paint on `body::before` / `body::after` behind everything.
  **This is not dark mode** — the page stays light in every state; only the ambient
  light, shadow hue and haze move. Imported from `globals.css`.
- `frontend/components/fx/ClimateEngine.tsx` — **added 2026-12-12.** Sets `data-sky`
  (dawn/day/dusk/night) and `data-season` (peak/shoulder/winter) on `<html>` from the
  real solar elevation over Leh (34.1526°N, 77.5771°E, NOAA low-precision algorithm),
  re-applying every 5 min and on `visibilitychange`. Also runs the pointer-tracked 3D
  card tilt. QA: pin a state with `localStorage.setItem('ltx-sky','dusk')` /
  `'ltx-season'`; remove the key to go back to live.
- `frontend/components/fx/MotionFX.tsx` — client component injecting scroll reveal,
  the altitude gauge, live weather chip, sound chip, festival marquee, hero photo layer,
  and the rotating headline destination. Cleans up on unmount. Skips `/admin`.
- `frontend/components/fx/BikeLoader.tsx` — first-visit-per-session loading curtain.
- Both mounted from `frontend/components/layout/ClientWrapper.tsx`.

`.bak-v2` … `.bak-v11` backups sit beside each file. Restore those to roll back.
They are **not** tracked in git (`git ls-files | grep .bak` → 0) — they are local only.

**Do not write card rules against `article`.** There is not a single `<article>` in this
markup; every card is an `<a class="block … rounded-2xl">`. Verified in the browser
2026-12-12: `main article[class*="rounded"]` matches **0** elements, `main a[class*=
"rounded-2xl"]` matches 6 on `/packages`. SKINV6's "cards: real depth instead of flat
outlines" rule has therefore been dead CSS since it was written, and the first draft of
V12 repeated the mistake. Use the anchor selector.

**Signature element:** an altitude gauge pinned to the left edge — a BRO-style yellow
milestone board showing metres, and a saffron bike that climbs a vertical rail from
Srinagar 1,585 m to Khardung La 5,602 m as the page scrolls. This is the one bold
thing on the page. Keep everything around it quiet.

## Assets

All three verified 2026-12-12 against both the repo and the live site.

- `frontend/public/images/hero.jpg` — **present** (227 KB) and live. Probed on load; if
  absent the original gradient shows and nothing breaks. **But it is 1584 × 672**,
  against the 2400 × 1400 minimum its own `images/README.txt` asks for — it will go
  soft on large screens. `hero.png` (2.1 MB) and `hero1.jpg` (3.4 MB) also sit in that
  folder unused.
- `frontend/public/audio/enfield-idle.mp3` — **supplied after all** (394 KB) and live at
  `/audio/enfield-idle.mp3`. The old "not yet supplied" note was stale. Two caveats:
  it is **over** the 300 KB budget `audio/README.txt` sets, and it carries **no ID3
  tags whatsoever** (LAME 3.100, no artist/title/licence), so its provenance cannot be
  verified from the file. That README says "MUST BE LICENSED. Do not rip from YouTube."
  The site is public and commercial — **confirm the licence or pull the clip.**
- **Corrected 2026-12-12:** "the live site serves no photography at all" was wrong.
  The homepage serves 18 real Supabase-hosted photographs. Package cards are the gap:
  6 of 7 are gradient placeholders, 1 has a photo. See open issue 5.

## Known state

Working: homepage, package detail page (desktop scroll-spy + mobile tabs, JustWravel
architecture), package listing, admin panel (dashboard / packages / bookings / photos),
itinerary editor, WhatsApp lead capture, enriched day-by-day itinerary copy for three packages.

**Also working, and previously mislabelled as broken or missing — all verified 2026-12-12:**
image upload (issue 1), the full booking + seat-reservation flow (issue 2), and
production deployment (issue 3). Three of the five original open issues were already
done. **Before trusting an entry on the Open issues list, verify it** — this file has
drifted badly behind the code. Where a claim has been checked, the check and its date
are recorded inline above.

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
3. ~~**Deployment never executed.**~~ **Live and working; verified 2026-12-12.**
   `welcometoladakh.com` → 308 → `www.welcometoladakh.com` → 200, served through
   Cloudflare in front of Vercel. `/packages` and `/departures` both render real data
   from the Render API against the production Supabase DB (live seat counts, ₹2,500
   deposit). `DEPLOY.md` documents Vercel + Render + Supabase; the old "nginx + PM2"
   note was superseded by `b5dc6b3`.
4. Next.js "1 Issue" dev-indicator — **local only, not a production bug.**
   `next.config.ts` sets `devIndicators: false`, which hides the badge but not the
   console. In `next dev` the page throws one uncaught
   `TypeError: Failed to execute 'getComputedStyle' on 'Window': parameter 1 is not
   of type 'Element'` from an eval'd one-liner (`at eff (<anonymous>:1:56)`).
   It is **not** MotionFX — both of its `getComputedStyle` calls are guarded. The live
   site logs **zero** console errors, so this is dev-tooling noise, not app code.
   Lowest-priority item on this list.
5. **Package cards need real photography. — HALF TRUE. The "zero photographs" claim
   was WRONG and is corrected here (re-checked against the live site 2026-12-12,
   later the same day).**
   - The homepage serves **18 real photographs** from Supabase Storage — gallery,
     banners, testimonials — and all of them load. Photography *has* been uploaded in
     production. The earlier note in this file said the opposite and was believed
     twice in one session. **Check the live site, not this line.**
   - What is still true is narrower: of the 7 package cards on `/packages`, **6 render
     gradient placeholders and 1 has a real photo**. That is the actual remaining work.
   - Lazy loading will fool you. Two gallery images read `naturalWidth === 0` and look
     broken until they scroll into view; their bytes are valid (correct JPEG/WebP magic,
     ICC profiles). Scroll them into view and wait before calling an image broken.
   - **Oversized originals are being served.** One homepage image is a 3872×2592,
     2.1 MB JPEG with an embedded ICC profile, displayed in a 320×192 slot. Nothing
     resizes on upload. Worth fixing before buying more photography.
6. **Rider-tier logic is duplicated front and back, with different coverage.**
   `backend/src/reservations/departure-metrics.ts → resolveRiderOptions()` handles three
   `bikeOptions` shapes: `{ riderModes: [...] }`, an array carrying `key`/`riderType`,
   and a bare-array fallback. `BookingClient.tsx` re-implements the same idea but only
   handles the array-with-`totalPrice` case. Both *seeded* shapes happen to agree, so
   nothing is broken today — but a `{ riderModes: [...] }` package would show riders a
   single fabricated "Dual Rider" tier at `discountedPrice` while the API prices from
   the real tiers. Fix by serving tiers from the API instead of re-deriving them.
7. **Delete `NEXT_PUBLIC_WHATSAPP` from the Vercel project env.** The code no longer
   reads it, so it is inert and the live link is fixed on the next deploy — but while
   the variable exists it is a loaded trap for whoever re-adds an env lookup. Its
   current value is the wrong number with a leading space. Not done here: changing
   production env vars is the owner's call.
9. **Two seed files define the slug `zanskar-valley-bike-expedition` differently, and
   package prices across the repo do not form a ladder.** Found 2026-12-12 while adding
   the new seeds; **nothing here was changed, because pricing is the Leh desk's call.**
   **THE COLLISION ALREADY FIRED IN PRODUCTION. Confirmed 2026-12-12 by fetching the
   slug directly.** `/packages/zanskar-valley-bike-expedition` returns 200 and serves
   an **8N/9D trip at ₹44,999** — that is `seed-new-routes.ts`'s definition, not
   `seed.ts`'s 6N/7D ₹34,000 one. So `seed-new-routes.ts` **has** been run against the
   production database, despite not being wired into package.json, and it overwrote the
   original row in place. The note below claiming that is "probably why this has gone
   unnoticed" is wrong about the cause: it went unnoticed because nobody compared the
   live row to either file.
   Two earlier claims in this file about that slug were also wrong and are withdrawn:
   that running the seed *would* clobber a live row (it already had), and that the slug
   was *no longer live* (it is — it is simply absent from the `/packages` listing).
   The rename to `zanskar-leh-circuit-8n9d` still stands and is still correct.
   - `seed.ts` (wired to `npm run seed`) defines it as **6N/7D, Kargil→Padum via the
     Suru valley, ₹34,000**. `seed-new-routes.ts` defines the *same slug* as **8N/9D,
     Leh→Zanskar→Leh, ₹44,999**. Both upsert by slug, so whichever runs last silently
     overwrites the other on the same package id — taking any departures and bookings
     attached to it with it. `seed-new-routes.ts` is **not** wired into package.json
     and must be run by hand, which is probably why this has gone unnoticed.
   - The new `zanskar-phuktal-expedition-7n8d` is a **third** Zanskar route
     (Lamayuru→Sirsir La→Singe La→Padum→Phuktal→Shinku La). Its slug does not collide,
     but three Zanskar SKUs on one listing is a product decision, not a code one.
   - Prices do not rise with duration anywhere. Existing: 7N/8D ₹25,000 (umling),
     7N/8D ₹28,500, 7N/8D ₹35,999, 6N/7D ₹34,000, 8N/9D ₹42,000, 8N/9D ₹44,999,
     9N/10D ₹31,500, 9N/10D ₹41,999, 10N/11D ₹34,999. A 6N/7D currently costs within
     ₹1,000 of the 11-day Deluxe. The new seeds are internally monotonic
     (₹19,999 · ₹22,999 · ₹25,999 · ₹28,999 · ₹39,999) but that only makes the clash
     with the existing numbers more visible once both are live.
   **Settle the real prices before running any seed**, or the listing will show a
   13-day Umling La traverse cheaper than an existing 10-day trip.
10. `ToggleInterestDto.riderMode` still uses a hardcoded
   `@IsIn(['dual','solo','byob','suv','standard'])`. Harmless now (no pricing), but a
   package with a custom tier key would 400 on "show interest" while succeeding on
   reservation. Left alone deliberately — relaxing it needs the same package-aware
   check the reservation path now has.
11. ~~**`seed-banners.ts:7` is a live 404 on the homepage.**~~ **FIXED, and the original
   claim was wrong on both counts.** Checked properly 2026-12-12:
   - **It was never live.** `seed-banners.ts` only writes when the Banner table is
     empty, is not wired into package.json, and has never been run against production.
     Neither banner's title, price or href appears in the live homepage HTML.
   - **The Zanskar slug is not a 404** — it returns 200. The genuinely dead target was
     the *other* banner's, `leh-ladakh-bike-trip-srinagar`, which 404s. The live
     equivalent is `srinagar-leh-manali-expedition` (9N/10D, ₹41,999 — the banner said
     ₹42,000, so the trip survived and only the slug moved).
   - The real defect was that **both** values were hardcoded and **both** had drifted:
     the Zanskar banner advertised ₹34,000 for a package that now costs ₹44,999.
   `seed-banners.ts` is rewritten: each banner names only a slug, and the href and price
   are derived from the package at run time. A missing slug now **fails the whole run**
   instead of publishing a dead link. Owner's copy is untouched.
12. **The live slugs bear no resemblance to what this file used to record.** As of
   2026-12-12 `/packages` serves seven packages:
   `leh-to-leh-bike-trip-7d`, `srinagar-leh-manali-expedition`, `turtuk-pangong-circuit`,
   `spiti-ladakh-expedition`, `umling-la-bike-expedition`,
   `delhi-manali-leh-srinagar-deluxe-bike-expedition`,
   `srinagar-leh-manali-delhi-deluxe-bike-expedition`. None of the four slugs recorded
   earlier in the day appear in that listing — but **the listing is not the set of live
   packages.** `zanskar-valley-bike-expedition` is absent from `/packages` and still
   returns 200 at its own URL. Do not infer that a package is gone from its absence in
   the listing; fetch the slug. (I got this wrong twice in one session by inferring.)
   **The database is reseeded often — never reason about
   which package owns a slug from this file. Query the live site.**

## Seeds

Packages are seeded by standalone scripts in `backend/prisma/`, each idempotent
(upsert by slug, departures matched on `(packageId, startDate)`):

- `npm run seed:deluxe` — Deluxe 10N/11D, both directions, 24 fixed departures
- `npm run seed:umling` — Umling La expedition
- `npm run seed:leh-circuits` — **added 2026-12-12, not yet run against any DB.**
  Four Leh-start circuits: Nubra–Pangong 5N/6D, Leh–Nubra–Turtuk–Pangong 6N/7D,
  Zanskar & Phuktal 7N/8D, and the Siachen Glacier 8N/9D.
- `npm run seed:traverse` — **added 2026-12-12, not yet run against any DB.**
  The two 12N/13D full traverses, Srinagar↔Manali↔Delhi, both carrying Hanle **and**
  Umling La. These are the superset of `seed:deluxe` (same traverse, no Umling La) and
  `seed:umling` (Umling La, no Srinagar/Manali legs), so they are a genuine new SKU
  rather than a duplicate — but see open issue 9 before running either.
  **Its prices are placeholders** derived pro-rata from the Deluxe tiers; they need
  the Leh desk's real costing before this is run. The ladder is deliberately
  monotonic: 5N/6D ₹19,999 · 6N/7D ₹22,999 · 8N/9D ₹28,999 · 10N/11D ₹34,999 (dual).

### Third-party brochures

The owner supplies competitor PDFs as source material. All four so far are **Endeavour
Ladakh** documents — a different company, with its own trademark, bank account, GST
number and email printed inside. `EL.pdf` is already seeded: it became
`seed-deluxe-expedition.ts`. Check the existing seeds before building a new one —
a supplied PDF may already be in the database.

Their brochures also contain errors, and so far every one has had at least one.
`leh.pdf` is titled "LEH TO TURTUK" on the cover but its itinerary has no Turtuk day,
and prints an 18,380 ft altitude for a day spent in the Leh valley.
`srinagar leh manali.pdf` carries **two** brief itineraries — an older 12-day one and a
13-day one with "Nubra- Turtuk - Nubra" pasted in (visibly a later insert, different
typeface) one slot too late, putting the group at Pangong, back at Nubra, then at Pangong
again. Its own reverse-direction companion, `manali leh srinagar.pdf`, places that day
correctly, which both confirms the error and gives the fix.
Read the trip-plan page, not the cover; cross-check the two directions against each other
where both exist; and fix what is wrong rather than inheriting it.

The rule, applied to `seed-turtuk-siachen.ts` and to be applied to any future one:
**take the facts, write the words.** Route, distances, altitudes, passes, day
structure and difficulty are geography and logistics — not anyone's property. Titles,
taglines, descriptions, highlights, day narration, inclusions and exclusions are
written fresh for Welcome to Ladakh. Never copy their marketing prose or photography,
and never put their bank details, email or brand anywhere in this repo — **it is public**.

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
