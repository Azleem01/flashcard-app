"use client";

interface FlipCardProps {
  front: string;
  back: string;
  isFlipped: boolean;
  onClick: () => void;
}

export function FlipCard({ front, back, isFlipped, onClick }: FlipCardProps) {
  return (
    <div
      className="relative h-64 w-full cursor-pointer select-none"
      style={{ perspective: "1200px" }}
      onClick={onClick}
      role="button"
      aria-label={isFlipped ? "Card back — click to flip" : "Card front — click to reveal"}
    >
      <div
        className="relative h-full w-full transition-transform duration-500"
        style={{
          transformStyle: "preserve-3d",
          transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
        }}
      >
        {/* Front face */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-slate-200 dark:border-[#38444d] bg-white dark:bg-[#1e2732] p-8 shadow-md"
          style={{ backfaceVisibility: "hidden" }}
        >
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-500 dark:text-[#1d9bf0] mb-4">
            Question
          </p>
          <p className="text-center text-xl font-bold text-black dark:text-white leading-relaxed whitespace-pre-wrap">
            {front}
          </p>
          <p className="mt-6 text-xs font-medium text-gray-500 dark:text-gray-400">Tap to reveal answer</p>
        </div>

        {/* Back face */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-indigo-200 dark:border-[#1d9bf0]/40 bg-indigo-50 dark:bg-[#1d3a4f] p-8 shadow-md"
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-500 dark:text-[#1d9bf0] mb-4">
            Answer
          </p>
          <p className="text-center text-xl font-bold text-black dark:text-white leading-relaxed whitespace-pre-wrap">
            {back}
          </p>
        </div>
      </div>
    </div>
  );
}
