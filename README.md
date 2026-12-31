# CampusTrade

A student-to-student marketplace for Rwanda. Buyers can browse listings, compare the seller's new-market reference price with the requested price, save items, and visit shareable seller profiles.

## Local development

Install dependencies with `npm install`, then copy `.env.example` to `.env.local`.

Start the API and web app in separate terminals:

```powershell
npm run api:dev
npm run dev
```

`npm run build` also compiles the API into `server-dist/`. For deployment, run `npm run api:start` and configure the web host or reverse proxy to send `/api` requests to the Express server.

Without Supabase settings, the app intentionally shows no sample users or products. Configure Supabase and Google sign-in before creating accounts, publishing listings, or saving favorites.

## Enable Supabase and Google sign-in

1. Create a Supabase project.
2. In the Supabase SQL Editor, run the migrations in order: [`202612290001_marketplace.sql`](./supabase/migrations/202612290001_marketplace.sql), [`202612290002_listing_images.sql`](./supabase/migrations/202612290002_listing_images.sql), then [`202612300001_seller_sales_and_public_listings.sql`](./supabase/migrations/202612300001_seller_sales_and_public_listings.sql).
3. In `.env.local`, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the Supabase project API settings. Also set `SUPABASE_URL` and `SUPABASE_ANON_KEY` for the API server (they can use the same values).
4. In Supabase Authentication, enable Google and configure the Google OAuth client credentials there. Add the local app URL and production app URL to the allowed redirect URLs.
5. Restart both development processes.

The configured mode stores public profiles, listings, and saved items in Supabase. Sellers can upload 1–5 real item photos (JPG, PNG, or WebP, up to 5 MB each); photos are stored in the `listing-images` bucket with per-user upload/delete policies. Seller payout numbers are kept in a separate private table. Row-level security policies restrict private data and require a saved payout number before creating a listing. Messaging and ratings are not connected yet.

Listings can be tied to a listed campus or marked Public / Rwanda-wide. The campus selector is a curated directory; choose the public option for an unlisted institution or a seller without a campus affiliation.

The Supabase anon/publishable key is intended for browser use with the supplied row-level security policies. **Never place a Supabase service-role key or MTN credential in a `VITE_*` variable or browser code.**

## MTN MoMo status

The Express API scaffold validates a signed-in Supabase user and reads the listing price from the database. `POST /api/payments/momo/initiate` deliberately returns `503` and does not start a payment. Collection, provider callbacks/signature verification, escrow, refunds, and reconciliation still need implementation and testing with MTN's approved API before checkout can be enabled.

MTN environment variable names are listed in `.env.example` for future server-side configuration. Adding credentials alone will not activate payments. Never ask users for or store their MoMo PIN.

For SQL examples, migration guidance, and the secure MTN integration checklist, see [`README-config.md`](./README-config.md).

## Checks

```powershell
npm run lint
npm run build
```
