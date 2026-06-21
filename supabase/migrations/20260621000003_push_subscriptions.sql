-- push_subscriptions: stores Web Push endpoint + VAPID keys per user device
create table public.push_subscriptions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  endpoint   text not null,
  p256dh     text not null,
  auth       text not null,
  created_at timestamptz not null default now(),
  -- prevent duplicate subscriptions for the same endpoint
  unique (user_id, endpoint)
);
