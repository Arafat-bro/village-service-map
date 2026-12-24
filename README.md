# গ্রাম সেবা মানচিত্র — Village Service Map

Final deployable, zero-cost stack. Owner controls code, GitHub, Cloudflare, D1 database, domain and revenue.

## Stack
Cloudflare Pages + Pages Functions (Workers runtime), Cloudflare D1, Leaflet, OpenStreetMap tiles, Nominatim search, Overpass API. No paid API or hosting required on free tiers.

## Features
Bangla mobile-first UI, area search, current location, category filter, distance, call, Google Maps directions, helplines, add/correct place, business free/featured/sponsor listing, manual bKash/Nagad payment record, admin approval data, CSV/JSON export, PWA offline cache, sitemap, takedown/correction form, Feni Sadar seed data.

## Deploy, your accounts only
1. Create your GitHub repo and push this folder.
2. Create free Cloudflare account.
3. `npm run db:create`, copy database_id into `wrangler.toml`.
4. `npm run db:migrate`
5. Cloudflare Pages: connect your GitHub repo, build command empty, output directory `public`.
6. Pages Settings > Functions > D1 binding: variable `DB`, your database.
7. Pages Settings > Environment variables/secrets: `ADMIN_TOKEN` = long private password only you know.
8. Deploy. Add your domain later if you buy one; `*.pages.dev` is free.
9. Open `/admin.html`, enter token, load pending places/businesses, record payments, export data.

Local dev: `npm run dev` after D1 local setup. Test: `npm test`.

## Admin approval API
Admin UI loads all tables and records payments/exports. Approve/update/delete via API with header `x-admin-token`:
- POST `/api/admin/update` `{table:"places",id:1,status:"approved",featured:true}`
- POST `/api/admin/delete` `{table:"places",id:1}`
- GET `/api/export/places/csv` or `/api/export/businesses/json`

## Backup / export
Weekly: Admin export places/businesses/payments CSV+JSON. Also `npx wrangler d1 export village-service-map --remote --output backup.sql`. Keep backups in your GitHub private repo or Drive. Restore with `wrangler d1 execute --remote --file=backup.sql` on a new D1.

## Earning setup
Free listing for trust. Charge local pharmacy/clinic/coaching/nursery/shop for featured pin and sponsor slot monthly. Take bKash/Nagad manually, verify TrxID, record in Admin payment, set business/place `featured=1,status=approved`. Later add district sponsor and union page sponsor. Do not sell emergency/public service ranking.

## Data and copyright
Map data © OpenStreetMap contributors, ODbL. Keep attribution visible. User-submitted data needs admin approval. Correction/takedown form is on homepage; remove wrong/private phone numbers quickly.

## Design
Deep green #14532D, cream #FFF8E7, amber #D97706, ink #1F2937, Hind Siliguri + Inter, 8px spacing, 16px radius cards, 48px touch targets, list first on mobile.

## Ownership
No vendor lock-in: static frontend, standard SQL, exportable data, replace Cloudflare with any static host + small API if needed.
