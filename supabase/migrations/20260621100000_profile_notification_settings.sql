-- Add per-user notification interval (hours) and last-notified timestamp to profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS reminder_interval_hours int NOT NULL DEFAULT 24,
  ADD COLUMN IF NOT EXISTS last_notified_at timestamptz;
