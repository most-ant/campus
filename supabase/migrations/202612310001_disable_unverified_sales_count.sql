-- Seller-controlled listing status is not evidence of a completed sale.
drop trigger if exists listings_refresh_sold_listing_count on public.listings;
drop function if exists public.refresh_sold_listing_count();

update public.profiles
set sold_listing_count = 0
where sold_listing_count <> 0;
