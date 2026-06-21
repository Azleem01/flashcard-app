import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { deleteCard } from "@/app/actions/card";
import { CardForm } from "@/components/CardForm";
import type { Card } from "@/types/database";

export default async function DeckPage({
  params,
}: {
  params: Promise<{ deckId: string }>;
}) {
  const { deckId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: deck }, { data: cards }] = await Promise.all([
    supabase.from("decks").select("*").eq("id", deckId).single(),
    supabase
      .from("cards")
      .select("*")
      .eq("deck_id", deckId)
      .order("created_at", { ascending: true }),
  ]);

  if (!deck) notFound();

  const isOwner = deck.user_id === user!.id;

  return (
    <div className="min-h-full">
      <nav className="bg-white dark:bg-[#1e2732] border-b border-slate-200 dark:border-[#38444d] px-6 py-4 flex items-center gap-3">
        <Link
          href="/dashboard"
          className="text-sm text-slate-500 dark:text-[#8b98a5] hover:text-slate-700 dark:hover:text-[#e7e9ea] transition"
        >
          ← Dashboard
        </Link>
        <span className="text-slate-300 dark:text-[#38444d]">/</span>
        <span className="text-sm font-medium text-slate-900 dark:text-[#e7e9ea] truncate">
          {deck.title}
        </span>
      </nav>

      <main className="max-w-3xl mx-auto px-6 py-10">
        <div className="flex items-start justify-between mb-2">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-[#e7e9ea]">{deck.title}</h1>
          {cards && cards.length > 0 && (
            <Link
              href={`/decks/${deckId}/study`}
              className="shrink-0 rounded-lg bg-indigo-600 dark:bg-[#1d9bf0] px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 dark:hover:bg-[#1a8cd8] transition"
            >
              Study Now
            </Link>
          )}
        </div>

        {deck.description && (
          <p className="text-slate-500 dark:text-[#8b98a5] mb-8">{deck.description}</p>
        )}

        {/* Card list */}
        <section className="space-y-3 mb-10">
          {!cards?.length ? (
            <p className="text-sm text-slate-400 dark:text-[#8b98a5] py-6 text-center border border-dashed border-slate-200 dark:border-[#38444d] rounded-xl">
              No cards yet. Add one below.
            </p>
          ) : (
            cards.map((card: Card) => (
              <CardRow
                key={card.id}
                card={card}
                deckId={deckId}
                isOwner={isOwner}
              />
            ))
          )}
        </section>

        {/* Add card form — only for deck owners */}
        {isOwner && (
          <section>
            <h2 className="text-base font-semibold text-slate-700 dark:text-[#e7e9ea] mb-4">
              Add a Card
            </h2>
            <div className="rounded-xl border border-slate-200 dark:border-[#38444d] bg-white dark:bg-[#1e2732] p-5 shadow-sm">
              <CardForm deckId={deckId} />
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function CardRow({
  card,
  deckId,
  isOwner,
}: {
  card: Card;
  deckId: string;
  isOwner: boolean;
}) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-[#38444d] bg-white dark:bg-[#1e2732] p-4 shadow-sm flex gap-4 items-start">
      <div className="flex-1 min-w-0">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-medium text-slate-400 dark:text-[#8b98a5] mb-1">Front</p>
            <p className="text-sm text-slate-800 dark:text-[#e7e9ea] whitespace-pre-wrap">
              {card.front_text}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 dark:text-[#8b98a5] mb-1">Back</p>
            <p className="text-sm text-slate-800 dark:text-[#e7e9ea] whitespace-pre-wrap">
              {card.back_text}
            </p>
          </div>
        </div>
      </div>

      {isOwner && (
        <form
          action={async () => {
            "use server";
            await deleteCard(card.id, deckId);
          }}
        >
          <button
            type="submit"
            className="text-xs text-red-400 hover:text-red-600 transition"
          >
            Delete
          </button>
        </form>
      )}
    </div>
  );
}
