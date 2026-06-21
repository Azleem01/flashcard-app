-- decks: personal (user_id set) or global (is_global = true, user_id = null)
create table public.decks (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users (id) on delete cascade,
  title       text not null,
  description text,
  is_global   boolean not null default false,
  created_at  timestamptz not null default now()
);

-- cards: belong to a deck; no user_id — SM-2 progress is in user_card_progress
create table public.cards (
  id          uuid primary key default gen_random_uuid(),
  deck_id     uuid not null references public.decks (id) on delete cascade,
  front_text  text not null,
  back_text   text not null,
  created_at  timestamptz not null default now()
);

-- per-user SM-2 progress; covers both personal and global decks uniformly
create table public.user_card_progress (
  user_id          uuid not null references auth.users (id) on delete cascade,
  card_id          uuid not null references public.cards (id) on delete cascade,
  interval         int not null default 0,
  ease_factor      float not null default 2.5,
  repetitions      int not null default 0,
  next_review_due  timestamptz not null default now(),
  last_reviewed_at timestamptz,
  primary key (user_id, card_id)
);
