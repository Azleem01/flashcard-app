"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { FlipCard } from "@/components/FlipCard";
import { gradeCard } from "@/app/actions/study";
import type { Grade } from "@/lib/sm2";
import type { Card } from "@/types/database";

interface StudySessionProps {
  cards: Card[];
  deckId: string;
  deckTitle: string;
}

export function StudySession({ cards, deckId, deckTitle }: StudySessionProps) {
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [lastInterval, setLastInterval] = useState<number | null>(null);

  const current = cards[index];
  const isComplete = index >= cards.length;

  function handleFlip() {
    if (!isPending) setIsFlipped((f) => !f);
  }

  function handleGrade(grade: Grade) {
    if (!current || isPending) return;
    startTransition(async () => {
      const result = await gradeCard(current.id, grade);
      setLastInterval(result.interval);
      setIsFlipped(false);
      setTimeout(() => {
        setLastInterval(null);
        setIndex((i) => i + 1);
      }, 300);
    });
  }

  if (isComplete) {
    return (
      <div className="flex flex-col items-center justify-center text-center gap-6 py-20">
        <div className="text-5xl">🎉</div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-[#e7e9ea]">Session complete!</h2>
        <p className="text-slate-500 dark:text-[#8b98a5]">
          You reviewed all {cards.length} card{cards.length !== 1 ? "s" : ""}{" "}
          in <span className="font-medium dark:text-[#e7e9ea]">{deckTitle}</span>.
        </p>
        <div className="flex gap-3">
          <Link
            href={`/decks/${deckId}`}
            className="rounded-lg border border-slate-300 dark:border-[#38444d] px-5 py-2 text-sm font-semibold text-slate-700 dark:text-[#e7e9ea] hover:bg-slate-50 dark:hover:bg-[#253341] transition"
          >
            Back to Deck
          </Link>
          <Link
            href="/dashboard"
            className="rounded-lg bg-indigo-600 dark:bg-[#1d9bf0] px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 dark:hover:bg-[#1a8cd8] transition"
          >
            Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-10 space-y-6">
      {/* Progress */}
      <div className="flex items-center justify-between text-sm text-slate-500 dark:text-[#8b98a5]">
        <span>
          Card {index + 1} of {cards.length}
        </span>
        <div className="h-1.5 flex-1 mx-4 rounded-full bg-slate-200 dark:bg-[#38444d] overflow-hidden">
          <div
            className="h-full bg-indigo-500 dark:bg-[#1d9bf0] rounded-full transition-all duration-300"
            style={{ width: `${((index) / cards.length) * 100}%` }}
          />
        </div>
        <Link
          href={`/decks/${deckId}`}
          className="text-xs text-slate-400 dark:text-[#8b98a5] hover:text-slate-600 dark:hover:text-[#e7e9ea] transition"
        >
          Exit
        </Link>
      </div>

      {/* Card */}
      <FlipCard
        front={current.front_text}
        back={current.back_text}
        isFlipped={isFlipped}
        onClick={handleFlip}
      />

      {/* Feedback on last grade */}
      {lastInterval !== null && (
        <p className="text-center text-xs text-slate-400 dark:text-[#8b98a5] animate-pulse">
          Next review in {lastInterval} day{lastInterval !== 1 ? "s" : ""}
        </p>
      )}

      {/* Rating buttons — shown after flip */}
      <div
        className={`grid grid-cols-3 gap-3 transition-opacity duration-300 ${
          isFlipped && !isPending ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <RatingButton
          label="Hard"
          description="Still difficult"
          color="red"
          onClick={() => handleGrade("hard")}
          disabled={isPending}
        />
        <RatingButton
          label="Good"
          description="Got it with effort"
          color="amber"
          onClick={() => handleGrade("good")}
          disabled={isPending}
        />
        <RatingButton
          label="Easy"
          description="Knew it instantly"
          color="green"
          onClick={() => handleGrade("easy")}
          disabled={isPending}
        />
      </div>

      {!isFlipped && (
        <p className="text-center text-sm text-slate-400 dark:text-[#8b98a5]">
          Tap the card to see the answer, then rate yourself.
        </p>
      )}
    </div>
  );
}

const colorMap = {
  red: "border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50",
  amber: "border-amber-200 dark:border-amber-900/50 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20 disabled:opacity-50",
  green: "border-green-200 dark:border-green-900/50 text-green-700 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 disabled:opacity-50",
};

function RatingButton({
  label,
  description,
  color,
  onClick,
  disabled,
}: {
  label: string;
  description: string;
  color: "red" | "amber" | "green";
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex flex-col items-center gap-1 rounded-xl border bg-white dark:bg-[#1e2732] px-3 py-3 transition ${colorMap[color]}`}
    >
      <span className="font-semibold text-sm">{label}</span>
      <span className="text-xs opacity-70">{description}</span>
    </button>
  );
}
