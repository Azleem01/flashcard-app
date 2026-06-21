"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function createCard(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const deckId = formData.get("deck_id") as string;
  const frontText = (formData.get("front_text") as string).trim();
  const backText = (formData.get("back_text") as string).trim();

  if (!frontText || !backText) throw new Error("Front and back text required");

  // RLS ensures user owns the deck
  const { error } = await supabase
    .from("cards")
    .insert({ deck_id: deckId, front_text: frontText, back_text: backText });

  if (error) throw new Error(error.message);

  revalidatePath(`/decks/${deckId}`);
}

export async function updateCard(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const cardId = formData.get("card_id") as string;
  const deckId = formData.get("deck_id") as string;
  const frontText = (formData.get("front_text") as string).trim();
  const backText = (formData.get("back_text") as string).trim();

  if (!frontText || !backText) throw new Error("Front and back text required");

  const { error } = await supabase
    .from("cards")
    .update({ front_text: frontText, back_text: backText })
    .eq("id", cardId);

  if (error) throw new Error(error.message);

  revalidatePath(`/decks/${deckId}`);
}

export async function deleteCard(cardId: string, deckId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase.from("cards").delete().eq("id", cardId);

  if (error) throw new Error(error.message);

  revalidatePath(`/decks/${deckId}`);
}
