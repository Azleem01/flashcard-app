import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { StudySession } from "@/components/StudySession";
import type { Card } from "@/types/database";

export default async function StudyPage({
  params,
}: {
  params: Promise<{ deckId: string }>;
}) {
  const { deckId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: deck }, { data: allCards }, { data: progress }] =
    await Promise.all([
      supabase.from("decks").select("id, title").eq("id", deckId).single(),
      supabase
        .from("cards")
        .select("id, deck_id, front_text, back_text, created_at")
        .eq("deck_id", deckId)
        .order("created_at", { ascending: true }),
      supabase
        .from("user_card_progress")
        .select("card_id, next_review_due")
        .eq("user_id", user!.id),
    ]);

  if (!deck) notFound();

  const now = new Date();
  const dueSet = new Set(
    (progress ?? [])
      .filter((p) => new Date(p.next_review_due) <= now)
      .map((p) => p.card_id)
  );
  const reviewedIds = new Set((progress ?? []).map((p) => p.card_id));

  // Cards due = never reviewed yet OR due now
  const dueCards = (allCards ?? []).filter(
    (c: Card) => !reviewedIds.has(c.id) || dueSet.has(c.id)
  );

  if (!allCards?.length) {
    return (
      <div className="min-h-full flex flex-col items-center justify-center text-center px-4">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-[#e7e9ea] mb-2">
          No cards in this deck yet
        </h2>
        <Link
          href={`/decks/${deckId}`}
          className="rounded-lg bg-indigo-600 dark:bg-[#1d9bf0] px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 dark:hover:bg-[#1a8cd8] transition"
        >
          Back to Deck
        </Link>
      </div>
    );
  }

  if (dueCards.length === 0) {
    return (
      <div className="min-h-full flex flex-col items-center justify-center text-center px-4">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-[#e7e9ea] mb-2">
          Nothing due for review!
        </h2>
        <p className="text-slate-500 dark:text-[#8b98a5] mb-6">
          All cards in <span className="font-medium dark:text-[#e7e9ea]">{deck.title}</span> are
          scheduled for later.
        </p>
        <Link
          href={`/decks/${deckId}`}
          className="rounded-lg bg-indigo-600 dark:bg-[#1d9bf0] px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 dark:hover:bg-[#1a8cd8] transition"
        >
          Back to Deck
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-full">
      <nav className="bg-white dark:bg-[#1e2732] border-b border-slate-200 dark:border-[#38444d] px-6 py-4 flex items-center gap-3">
        <Link
          href={`/decks/${deckId}`}
          className="text-sm text-slate-500 dark:text-[#8b98a5] hover:text-slate-700 dark:hover:text-[#e7e9ea] transition"
        >
          ← {deck.title}
        </Link>
        <span className="text-slate-300 dark:text-[#38444d]">/</span>
        <span className="text-sm font-medium text-slate-900 dark:text-[#e7e9ea]">
          Study Session
        </span>
      </nav>

      <StudySession
        cards={dueCards}
        deckId={deckId}
        deckTitle={deck.title}
      />
    </div>
  );
}
