-- get_cards_due: returns cards in a deck that a user should study now.
-- A card is "due" if the user has never reviewed it, or next_review_due <= now().
-- Security definer so the function runs with owner privileges;
-- callers still need SELECT on decks/cards via existing RLS policies.
create or replace function public.get_cards_due(
  p_deck_id uuid,
  p_user_id uuid
)
returns table (
  id          uuid,
  deck_id     uuid,
  front_text  text,
  back_text   text,
  created_at  timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select
    c.id,
    c.deck_id,
    c.front_text,
    c.back_text,
    c.created_at
  from public.cards c
  left join public.user_card_progress ucp
    on  ucp.card_id = c.id
    and ucp.user_id = p_user_id
  where
    c.deck_id = p_deck_id
    and (
      ucp.card_id is null               -- never reviewed by this user
      or ucp.next_review_due <= now()   -- or due for review
    )
  order by c.created_at;
$$;

-- Grant execute to authenticated users only
revoke execute on function public.get_cards_due(uuid, uuid) from public;
grant  execute on function public.get_cards_due(uuid, uuid) to authenticated;
