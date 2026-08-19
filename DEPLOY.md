# Deployment — welcometoladakh.com

**Stack in production:** Frontend on **Vercel** · API on **Render** · Database + file storage on **Supabase**.
Domain/DNS stays on **Hostinger** (shared hosting can't run this app; it only points the domain).

Once set up, **every `git push` auto-deploys** both the site and the API. That's your continuous-update workflow.

---

## 0. One-time: push the code to GitHub

The repo is already initialised locally with a `.gitignore` (real secrets are excluded). Create an
empty GitHub repo, then:

```bash
cd ~/Desktop/ladakh-bike
git remote add origin https://github.com/<you>/welcometoladakh.git
git branch -M main
git push -u origin main
```

Vercel and Render both connect to this GitHub repo and redeploy on every push.

---

## 1. Supabase — database + file storage

1. Create a project at supabase.com (free tier is fine). Pick a region near India (e.g. Mumbai `ap-south-1`).
2. **Database URL:** Project Settings → Database → *Connection string* → **URI**, and use the
   **Connection pooling / Transaction (port 6543)** one. That's your `DATABASE_URL`.
3. **Storage bucket:** Storage → New bucket → name it **`uploads`** → tick **Public** → create.
4. **API keys:** Project Settings → API → copy the **Project URL** (`SUPABASE_URL`) and the
   **`service_role`** secret key (`SUPABASE_SERVICE_KEY`). Keep the service key private — server only.

The database schema is applied automatically by Render on first deploy (`prisma migrate deploy`).
To seed the starter packages/categories after the first deploy, run locally against the Supabase URL:
```bash
cd backend
DATABASE_URL="<supabase-uri>" npx ts-node prisma/seed.ts
DATABASE_URL="<supabase-uri>" npx ts-node prisma/seed-circle-categories.ts
DATABASE_URL="<supabase-uri>" npx ts-node prisma/seed-banners.ts
```

---

## 2. Render — the NestJS API

New → **Web Service** → connect the GitHub repo.

- **Root Directory:** `backend`
- **Build Command:** `npm install && npm run build:prod`
- **Start Command:** `npm run start:prod`   (runs `prisma migrate deploy` then boots)
- **Environment variables** (from `backend/.env.production` — set real values here, not in the file):

  | Key | Value |
  |---|---|
  | `DATABASE_URL` | Supabase pooler URI (port 6543) |
  | `ADMIN_USERNAME` | your admin login (change it) |
  | `ADMIN_PASSWORD` | a strong password (change it) |
  | `ADMIN_JWT_SECRET` | a long random string |
  | `FRONTEND_URL` | `https://www.welcometoladakh.com,https://welcometoladakh.com` |
  | `SUPABASE_URL` | Supabase Project URL |
  | `SUPABASE_SERVICE_KEY` | Supabase service_role key |
  | `SUPABASE_BUCKET` | `uploads` |

After it deploys you get a URL like `https://welcometoladakh-api.onrender.com`.
Test it: open `.../api/packages` — you should get JSON.

> Note: Render's free tier sleeps after inactivity (first request takes ~30s to wake). The paid
> plan stays warm — worth it for a live booking site.

---

## 3. Vercel — the Next.js frontend

New Project → import the same GitHub repo.

- **Root Directory:** `frontend`
- Framework preset: **Next.js** (auto-detected)
- **Environment variables** (from `frontend/.env.production`):

  | Key | Value |
  |---|---|
  | `NEXT_PUBLIC_API_URL` | `https://<your-render-service>.onrender.com/api`  ← must end in `/api` |
  | `NEXT_PUBLIC_SITE_URL` | `https://www.welcometoladakh.com` |
  | `NEXT_PUBLIC_WHATSAPP` | `919419999876` (optional — code no longer reads it) |

Deploy. You'll get a `*.vercel.app` URL to test before pointing the domain.

---

## 4. Domain — point welcometoladakh.com at Vercel (DNS on Hostinger)

In Vercel → Project → Settings → Domains, add `welcometoladakh.com` and `www.welcometoladakh.com`.
Vercel shows the exact records. In Hostinger → Domains → DNS zone, set what Vercel tells you, typically:

- `A` record `@` → the IP Vercel shows (e.g. `76.76.21.21`)
- `CNAME` record `www` → `cname.vercel-dns.com`

DNS takes minutes to a few hours. SSL is automatic once it resolves.

(Optional) For a tidy API subdomain, add `api.welcometoladakh.com` as a custom domain on the Render
service and set `NEXT_PUBLIC_API_URL=https://api.welcometoladakh.com/api` in Vercel.

---

## 5. Before you call it live — checklist

- [ ] Changed `ADMIN_PASSWORD` and `ADMIN_JWT_SECRET` from the defaults.
- [ ] `/api/packages` on the Render URL returns JSON.
- [ ] Homepage loads on the `.vercel.app` URL and pulls packages.
- [ ] Log into `/admin`, upload one photo → it lands in the Supabase `uploads` bucket and shows on the site.
- [ ] Submit the homepage enquiry form → the lead appears in Admin → Leads.
- [ ] Set the site meta title/description in Admin → SEO → Site Metadata.

---

## Continuous updates (the whole point)

```bash
# make changes locally, then:
git add -A && git commit -m "what changed" && git push
```

That's it — Vercel rebuilds the site and Render rebuilds the API automatically. Database schema
changes: create the migration locally (`npx prisma migrate dev --name ...`), commit it, and Render
applies it on the next deploy via `prisma migrate deploy`.

---

## How the code adapts (already wired for you)

- **Uploads:** `backend/src/upload/upload.controller.ts` uses Supabase Storage when `SUPABASE_URL` +
  `SUPABASE_SERVICE_KEY` are set, and falls back to local disk in development — so nothing changes
  when you run it on your laptop.
- **API URL:** the frontend reads `NEXT_PUBLIC_API_URL` everywhere (falls back to `localhost:3001` in dev).
- **CORS:** the API allows `FRONTEND_URL` (comma-separated) plus localhost.
- **Admin login & JWT:** read from `ADMIN_USERNAME` / `ADMIN_PASSWORD` / `ADMIN_JWT_SECRET`.
