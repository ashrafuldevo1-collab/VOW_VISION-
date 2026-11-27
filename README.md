# VOW & VISION

**Every Moment, Beautifully Planned.**

An ultra-premium wedding & event planning management platform — a production-grade international agency portfolio project for **7one Studio**.

![Stack](https://img.shields.io/badge/Next.js_16-App_Router-black) ![TS](https://img.shields.io/badge/TypeScript_5-strict-blue) ![Prisma](https://img.shields.io/badge/Prisma_6-ORM-darkgreen) ![Tailwind](https://img.shields.io/badge/Tailwind_4-luxury_system-orange)

---

## 1. What This Is

VOW & VISION is a complete luxury event house platform:

- **Public experience website** — cinematic home page, 6 service experiences, packages, venues with live date-availability checking, vendor partners, team, gallery, journal, testimonials, FAQ, contact — all bilingual (English / বাংলা) with dark & light modes.
- **Booking engine** — no-registration event inquiries, consultation scheduling, reference images, a full admin review pipeline (Pending → Reviewing → Approved → Confirmed → Completed / Rejected / Cancellation-Requested), and **transaction-safe venue double-booking prevention** (409 on conflicts).
- **Admin command center** (`/#/admin`) — 17 modules: overview analytics, bookings, consultations, quotations, events, clients (auto-generated access codes), vendors + assignments, venues + availability manager, guests, budgets with SVG spend charts, packages, testimonials, journal, gallery, team, media library, CMS category pages, site settings. Every mutation is validated, rate-limited where public, and audit-logged.
- **Client planning workspace** (`/#/workspace`) — approved clients sign in with an access code to see event overview, planning checklist, event timeline, budget with charts, guest management (add / edit / CSV import & export / RSVP links), vendor assignments, documents, meetings, and notifications.
- **Guest RSVP portal** (`/#/rsvp/<token>`) — private, tokenized invitation pages. Guest lists are never public.

> **Honesty by design:** prices shown anywhere are indicative ("starting from"); final quotations are issued only through the admin quotation system. No fake payment confirmations — payments are records you enter, and venue availability is real database state.

---

## 2. Tech Stack

| Layer | Choice |
|---|---|
| Framework | **Next.js 16** (App Router, single-route SPA + hash routing) |
| Language | **TypeScript 5**, strict |
| Styling | **Tailwind CSS 4** + custom champagne-gold design tokens |
| UI kit | **shadcn/ui** (New York) + Lucide icons + Framer Motion |
| Database | **SQLite** via **Prisma ORM** (schema is PostgreSQL-portable — swap the provider and `jsonArr`/`jsonObj` string-JSON fields can become native `Json` columns) |
| Auth | Signed HMAC-SHA256 session tokens in **HttpOnly SameSite cookies**; **bcrypt** (cost 12) password hashing |
| Security | Zod server-side validation, same-origin + custom-header CSRF guard, sliding-window rate limits, role-based admin permissions, activity audit log |
| Media | Curated image registry (`src/lib/media-generated.json`, 178 OSS-hosted URLs) + admin Media Library (URL adds & base64 uploads stored in DB) |
| Fonts | Self-hosted Cormorant Garamond, Jost, Noto Serif Bengali (`/public/fonts`) |

---

## 3. Quick Start (Local)

```bash
# 1. install dependencies
bun install        # or: npm install

# 2. configure environment
cp .env.example .env   # set AUTH_SECRET for anything beyond local dev

# 3. create the database schema
bun run db:push        # prisma db push

# 4. seed rich demo data
bun prisma/seed.ts

# 5. run
bun run dev            # http://localhost:3000
```

Lint & type checks:

```bash
bun run lint
bunx tsc --noEmit
```

### Demo credentials

| Role | How to sign in |
|---|---|
| **Admin (SUPER_ADMIN)** | `/#/admin` — `admin@vowandvision.com` / `Admin@Vow2025` |
| **Admin (MANAGER)** | `/#/admin` — `ayesha@vowandvision.com` / `Planner@2025` |
| **Client workspace** | `/#/workspace` — access code `VV-AMARA-2025` (or `VV-FARHAN-2025`, `VV-NUSRAT-2025`) |
| **Guest RSVP** | Open any guest's RSVP link from the workspace Guests tab (`…/#/rsvp/<token>`); demo guests in the seed have tokens like `rsvp-demo-zoya` |

> Change all demo passwords before any real deployment.

---

## 4. Guided Tour (Golden Paths)

1. **Book an event as a visitor:** Home → “Request a Consultation” → fill the inquiry form → submit. You receive an inquiry reference (e.g. `cmwxxxx`). Nothing is confirmed yet — by design.
2. **Approve it as an admin:** `/#/admin` → Bookings → open the inquiry → **Approve**. The system creates a Client (with a generated access code) and a Planning Event in one transaction; if a managed venue was named and its date is taken you get a hard **409 conflict**.
3. **Plan as the client:** `/#/workspace` → enter the access code → overview, checklist, timeline, budget, guests (import a CSV: `name,email,phone,category,tableAssignment,dietaryPreference`), copy a guest RSVP link.
4. **Respond as a guest:** open the RSVP link → “Joyfully Accept” → dietary note → Confirm. The workspace RSVP board updates instantly.
5. **Watch the money:** Admin → Budgets → pick the event → edit items/payments, watch the SVG donut recompute. Clients see only their own event’s financials; vendors never see any.

---

## 5. Architecture Notes

```
src/
├─ app/
│  ├─ page.tsx            # single Next.js route = hash-routed SPA shell
│  ├─ layout.tsx          # fonts, ThemeProvider (next-themes), toaster
│  └─ api/**              # ~55 route handlers (public / workspace / admin / rsvp)
├─ components/
│  ├─ brand/              # logo + luxury design kit (lux.tsx)
│  ├─ site/               # header, footer, home page
│  ├─ pages/              # 19 public page components
│  ├─ admin/              # admin shell + 17 modules
│  └─ workspace/          # client workspace (9 tabs) + RSVP portal
├─ lib/
│  ├─ db.ts               # Prisma client
│  ├─ auth.ts             # tokens, cookies, bcrypt, rate limiter (server-only)
│  ├─ api-utils.ts        # ok/bad, guards, zod parse, audit log (server-only)
│  ├─ i18n.ts             # EN/BN dictionary + formatters
│  ├─ constants.ts        # status/label maps (bilingual, tone-coded)
│  ├─ store.ts            # Zustand: hash router, language, sessions
│  └─ client-api.ts       # fetch wrapper (auto CSRF header)
└─ prisma/schema.prisma   # 30+ models (see below)
```

**Database models:** AdminUser, Client, Event, EventCategory, EventPackage, Venue, VenueAvailability, Booking, Consultation, Vendor, VendorCategory, VendorAssignment, EventTimeline, PlanningTask, Guest, Budget, BudgetItem, Payment, Quotation, EventDocument, Testimonial, BlogPost, GalleryItem, TeamMember, MediaAsset, Notification, WebsiteSettings, ActivityLog.

**Why hash routing?** The sandbox serves a single Next.js route; the entire multi-page experience is delivered through `location.hash` (`/#/packages`, `/#/admin/bookings`, `/#/rsvp/<token>`), which also keeps deep links shareable and back/forward buttons working. Migrating to the App Router’s native routes is a mechanical move (each component maps 1:1 to a route segment) — the component tree does not change.

**Double-booking prevention:** `VenueAvailability` has a unique `(venueId, date)` index. Approving a booking or assigning an event to a venue/date runs inside `db.$transaction` — conflict check + `BOOKED` row creation are atomic; conflicts abort with `409`.

---

## 6. Security Model

- **Passwords:** bcrypt, cost 12. Session tokens: HMAC-SHA256-signed, expiring, HttpOnly, SameSite=Lax cookies (`vv_session` admin, `vv_client` workspace).
- **CSRF:** all state-changing API calls must carry `x-vv-csrf: 1` (added automatically by the client API wrapper) + same-origin check; cookies are SameSite.
- **Rate limits (per IP):** admin login 6/15min, workspace login 10/10min, public booking/contact/consultation 5/10min, RSVP 10/hour.
- **Authorization:** every admin mutation requires a valid session (+ MANAGER/SUPER_ADMIN role for destructive ops); every workspace record access re-verifies client ownership server-side; guest data and documents are private by default.
- **Validation:** Zod schemas on every request body with strict length caps; SQLite/Prisma parameterization eliminates SQL injection; React escaping eliminates XSS; uploads are whitelisted to `data:image/*` ≤ 2.5 MB.
- **Audit:** admin logins, bookings, quotations, content edits and deletions land in `ActivityLog`.

---

## 7. বাংলা গাইড (Bangla Guide)

# ভাও অ্যান্ড ভিশন — বিলাসবহুল বিবাহ ও ইভেন্ট পরিকল্পনা প্ল্যাটফর্ম

**প্রতিটি মুহূর্ত, সুন্দরভাবে পরিকল্পিত।** ৭ওয়ান স্টুডিওর জন্য নির্মিত একটি প্রিমিয়াম আন্তর্জাতিক এজেন্সি পোর্টফোলিও প্রজেক্ট।

### কী কী আছে

- **সম্পূর্ণ দ্বিভাষিক ওয়েবসাইট** (ইংরেজি / বাংলা) — সিনেম্যাটিক হোমপেজ, ৬টি সেবা অভিজ্ঞতা, প্যাকেজ, লাইভ তারিখ-প্রাপ্যতাসহ ভেন্যু, ভেন্ডর পার্টনার, টিম, গ্যালারি, জার্নাল, প্রশংসাপত্র, FAQ ও যোগাযোগ। ডার্ক ও লাইট মোড উভয়ই আছে।
- **বুকিং ইঞ্জিন** — নিবন্ধন ছাড়াই ইভেন্ট জানানো, পরামর্শ নির্ধারণ, রেফারেন্স ইমেজ এবং সম্পূর্ণ অ্যাডমিন পাইপলাইন। ডেটাবেজ ট্রানজ্যাকশনে **ভেন্যু ডাবল-বুকিং সম্পূর্ণ প্রতিরোধযোগ্য** (দ্বন্দ্ব হলে 409)।
- **অ্যাডমিন কমান্ড সেন্টার** (`/#/admin`) — ১৭টি মডিউল: হিসাব-নিগহানি, বুকিং, পরামর্শ, মূল্যপত্র, ইভেন্ট, ক্লায়েন্ট (স্বয়ংক্রিয় অ্যাক্সেস কোড), ভেন্ডর ও অ্যাসাইনমেন্ট, ভেন্যু ও প্রাপ্যতা ব্যবস্থাপনা, অতিথি, বাজেট (SVG চার্টসহ), প্যাকেজ, প্রশংসাপত্র, জার্নাল, গ্যালারি, টিম, মিডিয়া লাইব্রেরি, CMS ক্যাটাগরি পেজ ও সাইট সেটিংস।
- **ক্লায়েন্ট পরিকল্পনা ওয়ার্কস্পেস** (`/#/workspace`) — অনুমোদিত ক্লায়েন্ট অ্যাক্সেস কোড দিয়ে প্রবেশ করে ইভেন্ট সারসংক্ষেপ, চেকলিস্ট, টাইমলাইন, বাজেট, অতিথি ব্যবস্থাপনা (CSV আমদানি/রপ্তানি ও আরএসভিপি লিঙ্ক), ভেন্ডর, ডকুমেন্ট, মিটিং ও নোটিফিকেশন দেখেন।
- **অতিথি আরএসভিপি** (`/#/rsvp/<token>`) — ব্যক্তিগত টোকেন-ভিত্তিক আমন্ত্রণ পেজ। অতিথি তালিকা কখনো জনসমক্ষে যায় না।

> সততা-প্রথম নীতি: সাইটে দেখানো সব মূল্য নির্দেশক (“শুরু মাত্র”); চূড়ান্ত মূল্যপত্র শুধুমাত্র অ্যাডমিন মূল্যপত্র ব্যবস্থা থেকে আসে। কোনো নকল পেমেন্ট নিশ্চিতকরণ নেই — পেমেন্ট হলো আপনার লিখিত রেকর্ড, এবং ভেন্যু প্রাপ্যতা সত্যিকারের ডেটাবেজ অবস্থা।

### দ্রুত শুরু

```bash
bun install
cp .env.example .env
bun run db:push
bun prisma/seed.ts
bun run dev        # http://localhost:3000
```

### ডেমো প্রবেশ

| ভূমিকা | প্রবেশ |
|---|---|
| অ্যাডমিন | `/#/admin` — `admin@vowandvision.com` / `Admin@Vow2025` |
| পরিকল্পনাকারী | `/#/admin` — `ayesha@vowandvision.com` / `Planner@2025` |
| ক্লায়েন্ট | `/#/workspace` — কোড `VV-AMARA-2025` (অথবা `VV-FARHAN-2025`, `VV-NUSRAT-2025`) |
| অতিথি আরএসভিপি | ওয়ার্কস্পেসের অতিথি ট্যাব থেকে লিঙ্ক কপি করুন; ডেমো টোকেন যেমন `rsvp-demo-zoya` |

> বাস্তব ব্যবহারের আগে সব ডেমো পাসওয়ার্ড বদলে ফেলুন।

### নিরাপত্তা

- পাসওয়ার্ড bcrypt (কস্ট ১২); সেশন HttpOnly + SameSite কুকিতে HMAC-SHA256 সই।
- CSRF প্রতিরোধ: সব পরিবর্তনকারী অনুরোধে `x-vv-csrf` হেডার + same-origin যাচাই।
- রেট লিমিট, রোল-ভিত্তিক অনুমতি, সার্ভার-সাইড Zod যাচাই, অডিট লগ।

---

## 8. Deployment Guide (Vercel + PostgreSQL)

The app is written for SQLite in this sandbox. To go to production:

1. **Switch the datasource.** In `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
   SQLite stores JSON-shaped columns as strings — this keeps working on PostgreSQL unchanged. (Optional: convert `gallery`, `images`, `amenities`, `includedServices`, `addOns`, `highlights`, `referenceImages`, `lineItems`, `value`, `details` columns to native `Json` and replace `jsonArr`/`jsonObj` calls with direct casts.)
2. **Provision Postgres** (Neon / Supabase / RDS) and set `DATABASE_URL` + a strong `AUTH_SECRET` in Vercel project env vars.
3. **Migrate:** `bunx prisma migrate deploy` (create migrations locally first with `bun run db:migrate`), then seed with `bun prisma/seed.ts` against the prod URL if you want the demo content.
4. **Build & deploy:** push the repo to GitHub → import in Vercel → default Next.js settings (build `next build`, no custom server needed). If you keep the hash-router SPA, zero rewrites are required; all APIs are same-origin `/api/*` routes.
5. **Post-deploy:** change admin passwords (create a small script with `bcrypt.hash`), clear demo clients you don’t need, and confirm `AUTH_SECRET` differs from the example value.

## 9. Database Backup Guide

**SQLite (local/sandbox):**

```bash
# consistent online backup
sqlite3 db/custom.db ".backup 'backups/vv-$(date +%F).db'"
# or simply stop the server and copy the file
cp db/custom.db backups/vv-manual.db
```

Restore: stop the app, replace `db/custom.db`, restart.

**PostgreSQL (production):**

```bash
# nightly logical dump (cron)
pg_dump "$DATABASE_URL" -Fc -f backups/vv-$(date +%F).dump
# restore
pg_restore -d "$DATABASE_URL" --clean backups/vv-2027-01-31.dump
```

Recommended: enable managed daily snapshots (Neon/Supabase built-ins) + ship weekly dumps to object storage (S3/GCS) with 30-day retention. Test restores quarterly — a backup you haven’t restored is a rumor.

---

## 10. Known Demo Boundaries

- Image URLs are re-hosted OSS links from a curated public-image search; swap in licensed photography for a real brand launch.
- Documents/contracts are generated text placeholders (data URLs) — wire real file storage (S3/Cloudinary) for production.
- The seed’s “demo” bookings/events are synthetic. Nothing on the site pretends a payment happened or a venue is free when the database says otherwise.

*Crafted with grace in Dhaka — for 7one Studio.*
