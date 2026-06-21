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
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center gap-3">
        <Link
          href="/dashboard"
          className="text-sm text-slate-500 hover:text-slate-700 transition"
        >
          ← Dashboard
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-sm font-medium text-slate-900 truncate">
          {deck.title}
        </span>
      </nav>

      <main className="max-w-3xl mx-auto px-6 py-10">
        <div className="flex items-start justify-between mb-2">
          <h1 className="text-2xl font-bold text-slate-900">{deck.title}</h1>
          {cards && cards.length > 0 && (
            <Link
              href={`/decks/${deckId}/study`}
              className="shrink-0 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition"
            >
              Study Now
            </Link>
          )}
        </div>

        {deck.description && (
          <p className="text-slate-500 mb-8">{deck.description}</p>
        )}

        {/* Card list */}
        <section className="space-y-3 mb-10">
          {!cards?.length ? (
            <p className="text-sm text-slate-400 py-6 text-center border border-dashed border-slate-200 rounded-xl">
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
            <h2 className="text-base font-semibold text-slate-700 mb-4">
              Add a Card
            </h2>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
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
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex gap-4 items-start">
      <div className="flex-1 min-w-0">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-medium text-slate-400 mb-1">Front</p>
            <p className="text-sm text-slate-800 whitespace-pre-wrap">
              {card.front_text}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 mb-1">Back</p>
            <p className="text-sm text-slate-800 whitespace-pre-wrap">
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
