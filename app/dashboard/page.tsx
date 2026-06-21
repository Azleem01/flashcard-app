import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/actions/auth";
import { deleteDeck } from "@/app/actions/deck";
import type { Deck } from "@/types/database";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: personalDecks }, { data: globalDecks }] = await Promise.all([
    supabase
      .from("decks")
      .select("*")
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("decks")
      .select("*")
      .eq("is_global", true)
      .order("title", { ascending: true }),
  ]);

  return (
    <div className="min-h-full">
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <span className="font-bold text-lg text-slate-900">FlashCards</span>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-500">{user!.email}</span>
          <Link
            href="/profile"
            className="text-sm text-slate-600 hover:text-slate-900 transition"
          >
            Profile
          </Link>
          <form action={logout}>
            <button
              type="submit"
              className="text-sm text-slate-600 hover:text-slate-900 transition"
            >
              Sign out
            </button>
          </form>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-10 space-y-12">
        {/* Personal decks */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-slate-900">
              My Personal Decks
            </h2>
            <Link
              href="/decks/new"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition"
            >
              + New Deck
            </Link>
          </div>

          {!personalDecks?.length ? (
            <EmptyState
              heading="No personal decks yet"
              body="Create your first deck to start studying."
            />
          ) : (
            <DeckGrid
              decks={personalDecks}
              showDelete
              deleteAction={deleteDeck}
            />
          )}
        </section>

        {/* Global/university decks */}
        <section>
          <h2 className="text-xl font-semibold text-slate-900 mb-6">
            Explore University Decks
          </h2>

          {!globalDecks?.length ? (
            <EmptyState
              heading="No university decks available yet"
              body="Admins can add shared decks for everyone."
            />
          ) : (
            <DeckGrid decks={globalDecks} />
          )}
        </section>
      </main>
    </div>
  );
}

function EmptyState({ heading, body }: { heading: string; body: string }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 px-8 py-12 text-center">
      <p className="font-medium text-slate-700">{heading}</p>
      <p className="mt-1 text-sm text-slate-400">{body}</p>
    </div>
  );
}

function DeckGrid({
  decks,
  showDelete,
  deleteAction,
}: {
  decks: Deck[];
  showDelete?: boolean;
  deleteAction?: (id: string) => Promise<void>;
}) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {decks.map((deck) => (
        <li
          key={deck.id}
          className="group relative rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition"
        >
          <Link href={`/decks/${deck.id}`} className="block">
            <h3 className="font-semibold text-slate-900 group-hover:text-indigo-600 transition truncate">
              {deck.title}
            </h3>
            {deck.description && (
              <p className="mt-1 text-sm text-slate-500 line-clamp-2">
                {deck.description}
              </p>
            )}
          </Link>
          {showDelete && deleteAction && (
            <form
              action={async () => {
                "use server";
                await deleteAction(deck.id);
              }}
              className="mt-4"
            >
              <button
                type="submit"
                className="text-xs text-red-400 hover:text-red-600 transition"
              >
                Delete
              </button>
            </form>
          )}
        </li>
      ))}
    </ul>
  );
}
