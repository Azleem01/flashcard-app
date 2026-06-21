"use client";

import { useActionState } from "react";
import { createCard, updateCard } from "@/app/actions/card";
import type { Card } from "@/types/database";

interface CardFormProps {
  deckId: string;
  card?: Card;
  onDone?: () => void;
}

export function CardForm({ deckId, card, onDone }: CardFormProps) {
  const action = card ? updateCard : createCard;
  const [, dispatch, pending] = useActionState(
    async (_: unknown, formData: FormData) => {
      await action(formData);
      onDone?.();
    },
    null
  );

  return (
    <form action={dispatch} className="space-y-3">
      <input type="hidden" name="deck_id" value={deckId} />
      {card && <input type="hidden" name="card_id" value={card.id} />}

      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">
          Front
        </label>
        <textarea
          name="front_text"
          required
          rows={2}
          defaultValue={card?.front_text}
          placeholder="Question or term…"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition resize-none"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">
          Back
        </label>
        <textarea
          name="back_text"
          required
          rows={2}
          defaultValue={card?.back_text}
          placeholder="Answer or definition…"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition resize-none"
        />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="flex-1 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 transition"
        >
          {pending ? "Saving…" : card ? "Update Card" : "Add Card"}
        </button>
        {onDone && (
          <button
            type="button"
            onClick={onDone}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 transition"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
