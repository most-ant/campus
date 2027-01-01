drop policy if exists "Sellers list only with a private payout method"
  on public.listings;
create policy "Sellers create their own available listings"
  on public.listings for insert to authenticated
  with check (
    seller_id = (select auth.uid())
    and status = 'available'
  );

drop table if exists public.seller_payout_methods;

create table public.marketplace_conversations (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  listing_title text not null,
  listing_price_rwf integer not null check (listing_price_rwf > 0),
  buyer_id uuid not null references public.profiles (id) on delete cascade,
  seller_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint marketplace_conversations_listing_buyer_key unique (listing_id, buyer_id),
  constraint marketplace_conversations_distinct_participants check (buyer_id <> seller_id)
);

create table public.marketplace_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.marketplace_conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index marketplace_messages_conversation_created_idx
  on public.marketplace_messages (conversation_id, created_at);

alter table public.marketplace_conversations enable row level security;
alter table public.marketplace_messages enable row level security;

revoke all on public.marketplace_conversations, public.marketplace_messages
  from anon, authenticated;
grant select on public.marketplace_conversations to authenticated;
grant select on public.marketplace_messages to authenticated;
grant insert (conversation_id, sender_id, body)
  on public.marketplace_messages to authenticated;

create policy "Conversation participants can read conversations"
  on public.marketplace_conversations for select to authenticated
  using (
    buyer_id = (select auth.uid())
    or seller_id = (select auth.uid())
  );

create policy "Conversation participants can read messages"
  on public.marketplace_messages for select to authenticated
  using (
    exists (
      select 1
      from public.marketplace_conversations conversation
      where conversation.id = marketplace_messages.conversation_id
        and (
          conversation.buyer_id = (select auth.uid())
          or conversation.seller_id = (select auth.uid())
        )
    )
  );

create policy "Conversation participants can send messages"
  on public.marketplace_messages for insert to authenticated
  with check (
    sender_id = (select auth.uid())
    and exists (
      select 1
      from public.marketplace_conversations conversation
      where conversation.id = marketplace_messages.conversation_id
        and (
          conversation.buyer_id = (select auth.uid())
          or conversation.seller_id = (select auth.uid())
        )
    )
  );

create or replace function public.get_or_create_listing_conversation(p_listing_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  buyer uuid := auth.uid();
  seller uuid;
  listing_title text;
  listing_price integer;
  conversation_id uuid;
begin
  if buyer is null then
    raise exception 'Sign in to contact the seller.';
  end if;

  select listing.seller_id, listing.title, listing.price_rwf
  into seller, listing_title, listing_price
  from public.listings listing
  where listing.id = p_listing_id
    and listing.status = 'available';

  if seller is null then
    raise exception 'This listing is unavailable.';
  end if;
  if seller = buyer then
    raise exception 'You cannot start a conversation with yourself.';
  end if;

  insert into public.marketplace_conversations (
    listing_id, listing_title, listing_price_rwf, buyer_id, seller_id
  )
  values (p_listing_id, listing_title, listing_price, buyer, seller)
  on conflict (listing_id, buyer_id) do nothing;

  select conversation.id
  into conversation_id
  from public.marketplace_conversations conversation
  where conversation.listing_id = p_listing_id
    and conversation.buyer_id = buyer;

  return conversation_id;
end;
$$;

revoke all on function public.get_or_create_listing_conversation(uuid) from public;
grant execute on function public.get_or_create_listing_conversation(uuid) to authenticated;
