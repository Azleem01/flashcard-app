-- ============================================================
-- Helper: security-definer function avoids per-row subquery cost
-- in policies that check admin status.
-- ============================================================
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select is_admin from public.profiles where id = auth.uid()),
    false
  );
$$;

-- ============================================================
-- Enable RLS on all tables
-- ============================================================
alter table public.profiles            enable row level security;
alter table public.decks               enable row level security;
alter table public.cards               enable row level security;
alter table public.user_card_progress  enable row level security;
alter table public.push_subscriptions  enable row level security;

-- ============================================================
-- profiles
-- ============================================================
-- Users read and update only their own profile
create policy "profiles: own read"
  on public.profiles for select
  using (id = auth.uid());

create policy "profiles: own update"
  on public.profiles for update
  using (id = auth.uid());

-- Admins may read any profile (needed for admin tooling)
create policy "profiles: admin read all"
  on public.profiles for select
  using (public.is_admin());

-- ============================================================
-- decks
-- ============================================================
-- Any authenticated user can read global decks
create policy "decks: authenticated read global"
  on public.decks for select
  to authenticated
  using (is_global = true);

-- Owners have full CRUD on their personal decks
create policy "decks: owner select"
  on public.decks for select
  using (user_id = auth.uid());

create policy "decks: owner insert"
  on public.decks for insert
  with check (user_id = auth.uid());

create policy "decks: owner update"
  on public.decks for update
  using (user_id = auth.uid());

create policy "decks: owner delete"
  on public.decks for delete
  using (user_id = auth.uid());

-- Admins can insert/update/delete global decks
create policy "decks: admin write global"
  on public.decks for insert
  with check (is_global = true and public.is_admin());

create policy "decks: admin update global"
  on public.decks for update
  using (is_global = true and public.is_admin());

create policy "decks: admin delete global"
  on public.decks for delete
  using (is_global = true and public.is_admin());

-- ============================================================
-- cards
-- ============================================================
-- Read cards belonging to a global deck
create policy "cards: read global deck cards"
  on public.cards for select
  using (
    exists (
      select 1 from public.decks d
      where d.id = cards.deck_id
        and d.is_global = true
    )
  );

-- Read/write cards in own personal deck
create policy "cards: owner select personal"
  on public.cards for select
  using (
    exists (
      select 1 from public.decks d
      where d.id = cards.deck_id
        and d.user_id = auth.uid()
    )
  );

create policy "cards: owner insert personal"
  on public.cards for insert
  with check (
    exists (
      select 1 from public.decks d
      where d.id = cards.deck_id
        and d.user_id = auth.uid()
    )
  );

create policy "cards: owner update personal"
  on public.cards for update
  using (
    exists (
      select 1 from public.decks d
      where d.id = cards.deck_id
        and d.user_id = auth.uid()
    )
  );

create policy "cards: owner delete personal"
  on public.cards for delete
  using (
    exists (
      select 1 from public.decks d
      where d.id = cards.deck_id
        and d.user_id = auth.uid()
    )
  );

-- Admins write cards to global decks
create policy "cards: admin write global"
  on public.cards for insert
  with check (
    public.is_admin() and
    exists (
      select 1 from public.decks d
      where d.id = cards.deck_id
        and d.is_global = true
    )
  );

create policy "cards: admin update global"
  on public.cards for update
  using (
    public.is_admin() and
    exists (
      select 1 from public.decks d
      where d.id = cards.deck_id
        and d.is_global = true
    )
  );

create policy "cards: admin delete global"
  on public.cards for delete
  using (
    public.is_admin() and
    exists (
      select 1 from public.decks d
      where d.id = cards.deck_id
        and d.is_global = true
    )
  );

-- ============================================================
-- user_card_progress
-- ============================================================
-- Users CRUD only their own progress rows
create policy "progress: own select"
  on public.user_card_progress for select
  using (user_id = auth.uid());

create policy "progress: own insert"
  on public.user_card_progress for insert
  with check (user_id = auth.uid());

create policy "progress: own update"
  on public.user_card_progress for update
  using (user_id = auth.uid());

create policy "progress: own delete"
  on public.user_card_progress for delete
  using (user_id = auth.uid());

-- ============================================================
-- push_subscriptions
-- ============================================================
-- Users CRUD only their own subscriptions
create policy "push: own select"
  on public.push_subscriptions for select
  using (user_id = auth.uid());

create policy "push: own insert"
  on public.push_subscriptions for insert
  with check (user_id = auth.uid());

create policy "push: own update"
  on public.push_subscriptions for update
  using (user_id = auth.uid());

create policy "push: own delete"
  on public.push_subscriptions for delete
  using (user_id = auth.uid());
