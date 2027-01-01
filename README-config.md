# CampusTrade Configuration Guide

This guide covers Supabase setup and common marketplace queries. CampusTrade displays asking prices and provides buyer–seller chat, but does not process or manage payments.

## 1. Configure Supabase

1. Create a Supabase project and keep its database password and API secrets private.
2. In **SQL Editor**, run these files in order:
   1. `supabase/migrations/202612290001_marketplace.sql`
   2. `supabase/migrations/202612290002_listing_images.sql`
   3. `supabase/migrations/202612300001_seller_sales_and_public_listings.sql`
   4. `supabase/migrations/202612310001_disable_unverified_sales_count.sql`
   5. `supabase/migrations/202701010001_marketplace_chat_without_payments.sql`
3. Copy `.env.example` to `.env.local`.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the project URL and anon/publishable key.
5. In **Authentication → Providers**, enable Google, configure OAuth credentials with Google, and set the local and production redirect URLs in Supabase's URL configuration.
6. Restart the web process and confirm that the `listing-images` Storage bucket and policies are installed.

The browser key is public by design and is safe only with the supplied Row Level Security (RLS) policies. Never use a `service_role` key in browser code, a `VITE_*` variable, a public repository, or a client-side request.

### Tables and safeguards

- `profiles`: public seller name, photo, campus and `sold_listing_count`. The count remains zero until a trusted transaction flow can verify sales.
- `listings`: products, seller-provided new-market reference, campus (nullable for public listings), meetup and `available`/`sold` status.
- `favorites`: private user-to-listing saved-item relationships.
- `marketplace_conversations` and `marketplace_messages`: private buyer–seller discussions, protected by participant-only RLS policies.
- `listing-images` Storage bucket: public listing photos; writes/deletes are restricted by the owner folder.
- Listing status is seller-reported inventory status, not proof of a completed transaction. It does not update `sold_listing_count`; profile update grants also prevent users from setting the count directly.

RLS policies are part of the security boundary. Do not disable RLS to make a query work; fix the policy/grant or query instead.

## 2. Useful Supabase SQL queries

Run these from the Supabase SQL Editor as an administrator. They are for inspection/administration, not for putting privileged credentials into the app.

### Check recent public/available listings

```sql
select
  id, title, seller_id, campus_id, price_rwf, original_retail_rwf,
  status, created_at
from public.listings
where status = 'available'
order by created_at desc
limit 50;
```

### Inspect seller completed-sale counts

```sql
select id, display_name, campus_id, sold_listing_count
from public.profiles
order by sold_listing_count desc, created_at desc
limit 50;
```

The count is currently zero because the app has no trusted transaction-verification flow. The frontend uses it for the **Recommended** order, with newest listing first when counts tie. Only available listings are shown in the marketplace.

### Find a user's listings

```sql
select id, title, campus_id, suggested_meetup, price_rwf, status, created_at
from public.listings
where seller_id = 'AUTH_USER_UUID'
order by created_at desc;
```

Replace `AUTH_USER_UUID` with the user's Supabase Auth UUID. `campus_id is null` identifies a Public / Rwanda-wide listing.

### Mark one of your listings sold

The owner can use **Mark as sold** on their available item. This changes inventory status only and does not change the completed-sale count. For admin-only manual correction:

```sql
update public.listings
set status = 'sold'
where id = 'LISTING_UUID'
  and seller_id = 'AUTH_USER_UUID'
  and status = 'available';
```

The ordinary user should not use the SQL Editor; use the in-app action instead.

### Audit/update a campus listing

```sql
select id, title, campus_id
from public.listings
where campus_id = 'ur-cst'
  and status = 'available'
order by created_at desc;
```

Campus identifiers are defined in `src/data/campuses.ts`. The list is curated, not guaranteed to be a definitive accreditation register. Rwanda's Higher Education Council publishes its current [Accredited Institutions directory](https://www.hec.gov.rw/accredited-institutions). The app also provides **Public / Rwanda-wide** for sellers without a campus affiliation or an institution/campus not present in the selector.

### Common client query patterns

The browser client is initialized in `src/lib/supabase.ts`; prefer existing typed functions in `src/lib/marketplaceApi.ts`. For a new read, use the authenticated/anon client with RLS, for example:

```ts
const { data, error } = await supabase
  .from('listings')
  .select('id, title, price_rwf, campus_id, status')
  .eq('status', 'available')
  .order('created_at', { ascending: false });
if (error) throw error;
```

Always check and surface the returned `error`. The marketplace does not collect payment details or process payments; buyers and sellers arrange payment directly.

## 3. Campus directory and public listings

The campus menu includes a maintained set of Rwanda higher-education locations. The HEC [Accredited Institutions directory](https://www.hec.gov.rw/accredited-institutions) is the authoritative place to check institutions, but its institution list does not necessarily enumerate every branch/campus. Update `src/data/campuses.ts` when verified campus details change.

Use **Public / Rwanda-wide** when the seller is not affiliated with a campus or their location is not listed. A public listing is included in **All campuses** and can be filtered directly from the campus selector. Sellers enter an area/safe public meetup instead of a campus name. The filter option does not imply that an institution is accredited or that a seller is verified.

## 4. Validation

After changing application code or migrations:

```powershell
npm run lint
npm run build
```

Apply new SQL migrations to a Supabase development project first, verify RLS with both anonymous and signed-in test accounts, then apply them to production.
