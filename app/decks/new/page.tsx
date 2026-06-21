import Link from "next/link";
import { createDeck } from "@/app/actions/deck";

export default function NewDeckPage() {
  return (
    <div className="min-h-full flex items-start justify-center pt-20 px-4">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center gap-2">
          <Link
            href="/dashboard"
            className="text-sm text-slate-500 dark:text-[#8b98a5] hover:text-slate-700 dark:hover:text-[#e7e9ea] transition"
          >
            ← Dashboard
          </Link>
        </div>

        <h1 className="text-2xl font-bold text-slate-900 dark:text-[#e7e9ea] mb-6">
          Create a New Deck
        </h1>

        <form action={createDeck} className="bg-white dark:bg-[#1e2732] rounded-2xl border border-slate-200 dark:border-[#38444d] p-6 shadow-sm space-y-4">
          <div>
            <label
              htmlFor="title"
              className="block text-sm font-medium text-slate-700 dark:text-[#e7e9ea] mb-1"
            >
              Title <span className="text-red-500">*</span>
            </label>
            <input
              id="title"
              name="title"
              type="text"
              required
              placeholder="e.g. Biochemistry Chapter 4"
              className="w-full rounded-lg border border-slate-300 dark:border-[#38444d] bg-white dark:bg-[#253341] px-3 py-2 text-sm text-slate-900 dark:text-[#e7e9ea] outline-none focus:border-indigo-500 dark:focus:border-[#1d9bf0] focus:ring-2 focus:ring-indigo-200 dark:focus:ring-[#1d9bf0]/20 transition placeholder:text-slate-400 dark:placeholder:text-[#8b98a5]"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-slate-700 dark:text-[#e7e9ea] mb-1"
            >
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              placeholder="Optional description…"
              className="w-full rounded-lg border border-slate-300 dark:border-[#38444d] bg-white dark:bg-[#253341] px-3 py-2 text-sm text-slate-900 dark:text-[#e7e9ea] outline-none focus:border-indigo-500 dark:focus:border-[#1d9bf0] focus:ring-2 focus:ring-indigo-200 dark:focus:ring-[#1d9bf0]/20 transition resize-none placeholder:text-slate-400 dark:placeholder:text-[#8b98a5]"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-indigo-600 dark:bg-[#1d9bf0] px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 dark:hover:bg-[#1a8cd8] transition"
          >
            Create Deck
          </button>
        </form>
      </div>
    </div>
  );
}
