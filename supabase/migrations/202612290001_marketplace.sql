create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 100),
  avatar_url text not null default '',
  campus_id text not null default 'ur-cst',
  major text not null default 'Student',
  year_of_study text not null default 'Not specified',
  is_student_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.seller_payout_methods (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  momo_number text not null check (
    momo_number ~ '^(\+?250(78|79)[0-9]{7}|0(78|79)[0-9]{7})$'
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null constraint listings_seller_id_fkey references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  category text not null check (category in ('textbooks', 'electronics', 'lab_tools', 'dorm', 'summaries', 'stationery')),
  price_rwf integer not null check (price_rwf >= 500),
  original_retail_rwf integer not null,
  condition text not null check (condition in ('Brand New', 'Like New', 'Good', 'Fair / Well-Used')),
  campus_id text not null,
  description text not null check (char_length(description) between 1 and 3000),
  images text[] not null default '{}',
  course_code text,
  suggested_meetup text not null,
  status text not null default 'available' check (status in ('available', 'sold')),
  created_at timestamptz not null default now(),
  constraint listing_student_price_below_market_reference check (
    original_retail_rwf > price_rwf
  )
);

create table if not exists public.favorites (
  user_id uuid not null references public.profiles (id) on delete cascade,
  listing_id uuid not null references public.listings (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

create index if not exists listings_available_created_idx
  on public.listings (created_at desc)
  where status = 'available';
create index if not exists listings_seller_id_idx on public.listings (seller_id);

alter table public.profiles enable row level security;
alter table public.seller_payout_methods enable row level security;
alter table public.listings enable row level security;
alter table public.favorites enable row level security;

revoke all on public.profiles, public.seller_payout_methods, public.listings, public.favorites
  from anon, authenticated;

grant select on public.profiles, public.listings to anon, authenticated;
grant insert (id, display_name, avatar_url, campus_id, major, year_of_study)
  on public.profiles to authenticated;
grant update (display_name, avatar_url, campus_id, major, year_of_study)
  on public.profiles to authenticated;
grant select, insert, update, delete on public.seller_payout_methods to authenticated;
grant insert, update, delete on public.listings to authenticated;
grant select, insert, delete on public.favorites to authenticated;

create policy "Profiles are public"
  on public.profiles for select
  using (true);
create policy "Users create their own profile"
  on public.profiles for insert to authenticated
  with check (id = (select auth.uid()));
create policy "Users update their own public profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "Payout details are private to the owner"
  on public.seller_payout_methods for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Users manage their own payout details"
  on public.seller_payout_methods for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "Users update their own payout details"
  on public.seller_payout_methods for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "Users delete their own payout details"
  on public.seller_payout_methods for delete to authenticated
  using (user_id = (select auth.uid()));

create policy "Available listings are public"
  on public.listings for select
  using (status = 'available' or seller_id = (select auth.uid()));
create policy "Sellers list only with a private payout method"
  on public.listings for insert to authenticated
  with check (
    seller_id = (select auth.uid())
    and status = 'available'
    and exists (
      select 1
      from public.seller_payout_methods payout
      where payout.user_id = (select auth.uid())
    )
  );
create policy "Sellers update their own listings"
  on public.listings for update to authenticated
  using (seller_id = (select auth.uid()))
  with check (seller_id = (select auth.uid()));
create policy "Sellers delete their own listings"
  on public.listings for delete to authenticated
  using (seller_id = (select auth.uid()));

create policy "Users read their own favorites"
  on public.favorites for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Users save their own favorites"
  on public.favorites for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "Users remove their own favorites"
  on public.favorites for delete to authenticated
  using (user_id = (select auth.uid()));
