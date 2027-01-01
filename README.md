# CampusTrade

A student-to-student marketplace for Rwanda. Buyers can browse listings, compare the seller's new-market reference price with the requested price, save items, and visit shareable seller profiles.

## Local development

Install dependencies with `npm install`, then copy `.env.example` to `.env.local`.

Start the web app:

```powershell
npm run dev
```

Without Supabase settings, the app intentionally shows no sample users or products. Configure Supabase and Google sign-in before creating accounts, publishing listings, or saving favorites.

## Enable Supabase and Google sign-in

1. Create a Supabase project.
2. In the Supabase SQL Editor, run the migrations in order: [`202612290001_marketplace.sql`](./supabase/migrations/202612290001_marketplace.sql), [`202612290002_listing_images.sql`](./supabase/migrations/202612290002_listing_images.sql), [`202612300001_seller_sales_and_public_listings.sql`](./supabase/migrations/202612300001_seller_sales_and_public_listings.sql), [`202612310001_disable_unverified_sales_count.sql`](./supabase/migrations/202612310001_disable_unverified_sales_count.sql), and [`202701010001_marketplace_chat_without_payments.sql`](./supabase/migrations/202701010001_marketplace_chat_without_payments.sql).
3. In `.env.local`, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the Supabase project API settings.
4. In Supabase Authentication, enable Google and configure the Google OAuth client credentials there. Add the local app URL and production app URL to the allowed redirect URLs.
5. Restart the web app.

The configured mode stores public profiles and listings, saved items, and buyer–seller chat messages in Supabase. Sellers can upload 1–5 real item photos (JPG, PNG, or WebP, up to 5 MB each); photos are stored in the `listing-images` bucket with per-user upload/delete policies. Row-level security restricts conversations and messages to their participants. Users must sign in to chat.

Listings can be tied to a listed campus or marked Public / Rwanda-wide. The campus selector is a curated directory; choose the public option for an unlisted institution or a seller without a campus affiliation.

The Supabase anon/publishable key is intended for browser use with the supplied row-level security policies. **Never place a Supabase service-role key in a `VITE_*` variable or browser code.**

CampusTrade displays seller-entered asking prices and provides chat for arranging a sale, but does not collect, transfer, or manage payments, payout details, fees, or escrow. Buyers and sellers arrange payment directly.

The optional Express process exposes only a health check at `/api/health`; it does not provide payment endpoints.

For SQL examples and migration guidance, see [`README-config.md`](./README-config.md).

## Checks

```powershell
npm run lint
npm run build
```
