export interface Profile {
  id: string;
  is_admin: boolean;
  created_at: string;
}

export interface Deck {
  id: string;
  user_id: string | null;
  title: string;
  description: string | null;
  is_global: boolean;
  created_at: string;
}

export interface Card {
  id: string;
  deck_id: string;
  front_text: string;
  back_text: string;
  created_at: string;
}

export interface UserCardProgress {
  user_id: string;
  card_id: string;
  interval: number;
  ease_factor: number;
  repetitions: number;
  next_review_due: string;
  last_reviewed_at: string | null;
}

export interface PushSubscription {
  id: string;
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  created_at: string;
}

export type CardWithProgress = Card & {
  user_card_progress: Pick<
    UserCardProgress,
    "interval" | "ease_factor" | "repetitions" | "next_review_due"
  > | null;
};
