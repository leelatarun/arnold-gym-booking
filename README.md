# Arnold Gym — Subscription & Booking Website

An old-school iron-gym website with online membership booking, a staff dashboard
for tracking subscriptions, Google Reviews + photos, Instagram/WhatsApp connect,
and a one-click **Excel importer** to move the gym's existing sheet online.

Built with **Next.js 16 (App Router) · React 19 · Tailwind v4 · Prisma 7 + SQLite**.
Designed track-now / pay-later: every subscription has a `Payment` model ready to
plug a gateway (Razorpay) into later, with no schema rework.

---

## 1. Run it locally

```bash
cd arnold-gym
npm install            # also runs `prisma generate`
npx prisma migrate dev # create the SQLite database (first time only)
npm run db:seed        # load plans + a few sample members
npm run dev            # http://localhost:3000
```

Useful scripts:

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build & serve |
| `npm run db:seed` | Seed plans + sample members |
| `npm run db:studio` | Open Prisma Studio to browse/edit the DB |
| `npm run db:migrate` | Create/apply a new migration after schema edits |

---

## 2. Configuration (`.env`)

```ini
DATABASE_URL="file:./dev.db"

# Admin dashboard — CHANGE BOTH before going live
ADMIN_PASSWORD="arnold123"
ADMIN_SESSION_SECRET="<long-random-string>"

# Google reviews/photos (optional — sample reviews show until set)
GOOGLE_PLACES_API_KEY=""
GOOGLE_PLACE_ID=""

# Social / contact (shown across the site)
NEXT_PUBLIC_INSTAGRAM_URL="https://instagram.com/arnoldgym"
NEXT_PUBLIC_WHATSAPP_NUMBER="919876543210"   # intl format, digits only
NEXT_PUBLIC_GYM_PHONE="+91 98765 43210"
NEXT_PUBLIC_GYM_ADDRESS="Main Road, Your City"
```

### Hooking up real Google Reviews & photos

1. In [Google Cloud Console](https://console.cloud.google.com/), create an API
   key and enable **Places API (New)**.
2. Restrict the key (HTTP referrers / API restriction to Places).
3. Find the gym's **Place ID** with the
   [Place ID finder](https://developers.google.com/maps/documentation/places/web-service/place-id).
4. Put both into `.env`. Reviews + photos are then pulled live (cached 24h).
   Photos are streamed through `/api/google-photo` so the key never reaches the
   browser. Note: the Places API returns up to **5 reviews** — this is a Google
   limitation, not the app.

---

## 3. Staff dashboard (`/admin`)

Log in at `/admin/login` with `ADMIN_PASSWORD` (default: `arnold123`). You get:

- **Dashboard** — total/active members, expiring-in-7-days, pending requests,
  revenue this month; approve/reject website sign-ups (records the payment),
  and one-tap WhatsApp reminders for expiring members.
- **Members** — search, add a walk-in member (active immediately), and renew
  (renewals extend from the current end date so members don't lose days).
- **Import Excel** — upload `.xlsx`/`.xls`/`.csv`, preview the mapping, then
  import. Columns are auto-detected (`Name, Phone, Plan, Start Date, End Date,
  Amount, Email`); members are matched by phone so re-imports update instead of
  duplicating. A template is at `/membership-template.csv`.

---

## 4. Public site features

- **Homepage** — hero with vintage stencil look, Google rating badge, pricing grid
  (with "Most Popular" badge for Quarterly), member reviews (live from Google or
  fallback samples), gallery (live Google photos or placeholder tiles), visit CTA
  with WhatsApp / Instagram / call links.
- **/join** — membership request form (no payment online yet), pre-selectable plan
  via `?plan=quarterly`. Creates a `pending` subscription; staff approves on the
  dashboard.
- **Floating social buttons** — WhatsApp + Instagram, always visible.

---

## 5. Data model

`Plan → Subscription → Payment`, with `Member` owning many subscriptions.
- `Subscription.status`: `pending | active | expired | cancelled` (real-world
  status is derived from dates at read time in `src/lib/format.ts`).
- `Subscription.source`: `website | walkin | import`.
- `Payment.method`: `cash | upi | card | online` — `online` + `reference` is the
  slot reserved for a gateway later.

---

## 6. Industry best practices for gym subscription management

These informed the design, and are the standard playbook if you grow this:

1. **One member, many subscriptions** — never overwrite a membership; append a
   new term. Keeps full history for renewals, disputes, and analytics.
2. **Derive status from dates** — store `endDate` and compute active/expired on
   read. Avoids stale "active" flags when nobody runs a nightly job.
3. **Separate payment from subscription** — a term can have part-payments,
   refunds, or be paid in cash today and online tomorrow. Don't bake amount-paid
   into the membership row.
4. **Match members by a stable key (phone)** — prevents duplicates when staff
   re-enter or re-import. Email is optional in India; phone is the real ID.
5. **Renew by extension, not reset** — add days onto the current end date so
   early renewers aren't penalised.
6. **Proactive expiry outreach** — the "expiring soon" list + WhatsApp reminders
   are the single biggest retention lever for small gyms.
7. **Soft-cancel, never hard-delete** — mark `cancelled`; keep the record.
8. **Auditability & backups** — for SQLite, copy `dev.db` on a schedule; on
   Postgres, use managed backups. Never let the only copy live on one laptop
   (the exact problem this project solves).
9. **Move off the spreadsheet, but keep an import/export path** — staff trust
   Excel; let them bulk-import and (future) export rather than forcing manual
   entry.
10. **Payments: start offline, instrument for online** — collect at the desk
    now, but model `Payment` so Razorpay/UPI autopay can switch on without a
    migration.

---

## 7. Going to production

- **Database**: SQLite is fine for a single gym on one machine. To go
  multi-device/cloud, switch to **Postgres** — change the adapter in
  `src/lib/prisma.ts` to `@prisma/adapter-pg`, set `provider = "postgresql"` in
  `prisma/schema.prisma`, and point `DATABASE_URL` at the Postgres URL.
- **Payments (chosen: add later)**: integrate **Razorpay** (best for India/UPI).
  Add an order-create route, a webhook to confirm payment, and write a
  `Payment` with `method: "online"` + the gateway `reference`. The booking flow
  already creates a `pending` subscription you can flip to `active` on webhook.
- **Hosting**: Vercel (set env vars; use Postgres) or any Node host. Back up the
  database regularly.
- **Security**: change `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET`; serve over
  HTTPS (the session cookie is `secure` in production). The `xlsx` parser only
  handles trusted admin uploads — keep the import route admin-only (it is).

---

## 8. File structure

```
arnold-gym/
├── prisma/
│   ├── schema.prisma       # Data model
│   ├── seed.ts             # Seed script (plans + samples)
│   └── migrations/         # Automatically generated
├── src/
│   ├── app/
│   │   ├── page.tsx        # Homepage
│   │   ├── join/           # Membership request
│   │   │   ├── page.tsx
│   │   │   └── actions.ts  # Server action: createBooking
│   │   ├── admin/
│   │   │   ├── login/      # Auth: /admin/login
│   │   │   └── (protected)/ # Protected routes
│   │   │       ├── page.tsx         # Dashboard
│   │   │       ├── members/page.tsx # Members & walk-in form
│   │   │       ├── import/page.tsx  # Excel import
│   │   │       ├── layout.tsx       # Auth guard + nav
│   │   │       └── actions.ts       # Approve/reject/renew
│   │   ├── api/
│   │   │   ├── google-photo/route.ts # Photo proxy
│   │   │   └── admin/import/route.ts # Excel parse & import
│   │   └── globals.css     # Vintage theme
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── Hero.tsx
│   │   ├── About.tsx
│   │   ├── Pricing.tsx
│   │   ├── Reviews.tsx
│   │   ├── Gallery.tsx
│   │   ├── Visit.tsx
│   │   ├── FloatingSocial.tsx
│   │   ├── BookingForm.tsx
│   │   ├── Icons.tsx (WhatsApp, Instagram, Phone)
│   │   └── admin/
│   │       ├── StatusBadge.tsx
│   │       ├── AddWalkInForm.tsx
│   │       └── ImportTool.tsx
│   └── lib/
│       ├── config.ts       # Site config from env
│       ├── format.ts       # INR, dates, status colors
│       ├── auth.ts         # Session token signing
│       ├── prisma.ts       # Prisma client singleton
│       ├── data.ts         # Server data queries
│       ├── admin.ts        # Admin stats & queries
│       ├── google-reviews.ts # Fetch Google data (fallback samples)
│       └── excel.ts        # Parse & normalize Excel rows
├── .env                    # Configuration
├── package.json
├── prisma.config.ts        # Prisma 7 config
└── README.md               # This file
```

---

## 9. Key design decisions

- **Vintage aesthetic**: Anton (display), Oswald (heading), Special Elite
  (typewriter accent), EB Garamond (body). Iron-brown theme, brass accents,
  worn paper textures, grayscale overlay on gallery. No gradients or shadows —
  flat, aged look throughout.
- **Track-now / pay-later**: No payment gateway wired by default. Booking creates
  a `pending` subscription; staff approves and records cash/UPI/card at the desk.
  `Payment` model is ready to accept `method: "online"` + gateway reference with
  zero schema changes.
- **One-click Excel migration**: `parseWorkbook()` auto-detects all common header
  names, resolves plans by name/amount/duration, matches members by phone to avoid
  duplicates, and imports in bulk with rollback-on-error.
- **Admin simplicity**: One password, session cookie (HMAC-signed, 12-hour TTL),
  no RBAC. Suitable for a small team. If you grow to 10+ staff, layer in role
  checks.
- **SQLite by default**: One file, zero setup. Backup by copying. Scale to
  Postgres by swapping the adapter — no code changes needed.
