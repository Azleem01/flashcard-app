"use server";

import { createClient } from "@/lib/supabase/server";
import { applySM2, DEFAULT_SM2_STATE, type Grade } from "@/lib/sm2";

export async function gradeCard(cardId: string, grade: Grade) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  // Fetch existing progress or start fresh
  const { data: existing } = await supabase
    .from("user_card_progress")
    .select("interval, ease_factor, repetitions")
    .eq("user_id", user.id)
    .eq("card_id", cardId)
    .maybeSingle();

  const current = existing
    ? {
        interval: existing.interval,
        easeFactor: existing.ease_factor,
        repetitions: existing.repetitions,
      }
    : DEFAULT_SM2_STATE;

  const result = applySM2(current, grade);

  const { error } = await supabase.from("user_card_progress").upsert(
    {
      user_id: user.id,
      card_id: cardId,
      interval: result.interval,
      ease_factor: result.easeFactor,
      repetitions: result.repetitions,
      next_review_due: result.nextReviewDue.toISOString(),
      last_reviewed_at: new Date().toISOString(),
    },
    { onConflict: "user_id,card_id" }
  );

  if (error) throw new Error(error.message);

  return { interval: result.interval, nextReviewDue: result.nextReviewDue };
}
