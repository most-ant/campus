alter table public.listings
  alter column campus_id drop not null;

alter table public.profiles
  add column if not exists sold_listing_count integer not null default 0
    check (sold_listing_count >= 0);

update public.profiles profile
set sold_listing_count = (
  select count(*)::integer
  from public.listings listing
  where listing.seller_id = profile.id
    and listing.status = 'sold'
);

create or replace function public.refresh_sold_listing_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    if new.status = 'sold' then
      update public.profiles
      set sold_listing_count = sold_listing_count + 1
      where id = new.seller_id;
    end if;
    return new;
  end if;

  if tg_op = 'DELETE' then
    if old.status = 'sold' then
      update public.profiles
      set sold_listing_count = greatest(0, sold_listing_count - 1)
      where id = old.seller_id;
    end if;
    return old;
  end if;

  if old.seller_id = new.seller_id then
    if old.status <> 'sold' and new.status = 'sold' then
      update public.profiles
      set sold_listing_count = sold_listing_count + 1
      where id = new.seller_id;
    elsif old.status = 'sold' and new.status <> 'sold' then
      update public.profiles
      set sold_listing_count = greatest(0, sold_listing_count - 1)
      where id = old.seller_id;
    end if;
  else
    if old.status = 'sold' then
      update public.profiles
      set sold_listing_count = greatest(0, sold_listing_count - 1)
      where id = old.seller_id;
    end if;
    if new.status = 'sold' then
      update public.profiles
      set sold_listing_count = sold_listing_count + 1
      where id = new.seller_id;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists listings_refresh_sold_listing_count on public.listings;
create trigger listings_refresh_sold_listing_count
  after insert or update or delete on public.listings
  for each row execute function public.refresh_sold_listing_count();
