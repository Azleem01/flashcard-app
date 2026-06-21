import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getActivePushSubscription } from "@/app/actions/push";
import { updateReminderInterval } from "@/app/actions/profile";
import { PushToggle } from "@/components/PushToggle";
import { logout } from "@/app/actions/auth";
import { ThemeToggle } from "@/components/ThemeToggle";

const INTERVAL_OPTIONS = [
  { value: 1, label: "Every hour" },
  { value: 2, label: "Every 2 hours" },
  { value: 4, label: "Every 4 hours" },
  { value: 6, label: "Every 6 hours" },
  { value: 12, label: "Every 12 hours" },
  { value: 24, label: "Once a day" },
];

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [activeEndpoint, { data: profile }] = await Promise.all([
    getActivePushSubscription(),
    supabase
      .from("profiles")
      .select("reminder_interval_hours")
      .eq("id", user!.id)
      .maybeSingle(),
  ]);

  const currentInterval = profile?.reminder_interval_hours ?? 24;

  return (
    <div className="min-h-full">
      <nav className="bg-white dark:bg-[#1e2732] border-b border-slate-200 dark:border-[#38444d] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="text-sm text-slate-500 dark:text-[#8b98a5] hover:text-slate-700 dark:hover:text-[#e7e9ea] transition"
          >
            ← Dashboard
          </Link>
          <span className="text-slate-300 dark:text-[#38444d]">/</span>
          <span className="text-sm font-medium text-slate-900 dark:text-[#e7e9ea]">Profile</span>
        </div>
        <ThemeToggle />
      </nav>

      <main className="max-w-xl mx-auto px-6 py-10 space-y-10">
        {/* Account info */}
        <section>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-[#e7e9ea] mb-4">Account</h2>
          <div className="rounded-xl border border-slate-200 dark:border-[#38444d] bg-white dark:bg-[#1e2732] px-5 py-4 shadow-sm space-y-3">
            <div>
              <p className="text-xs font-medium text-slate-400 dark:text-[#8b98a5] uppercase tracking-wide">
                Email
              </p>
              <p className="text-sm text-slate-800 dark:text-[#e7e9ea] mt-0.5">{user!.email}</p>
            </div>
            <form action={logout}>
              <button
                type="submit"
                className="text-sm text-red-500 hover:text-red-700 transition"
              >
                Sign out
              </button>
            </form>
          </div>
        </section>

        {/* Push notifications */}
        <section>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-[#e7e9ea] mb-4">
            Notifications
          </h2>
          <PushToggle initialEndpoint={activeEndpoint} />
        </section>

        {/* Reminder frequency */}
        <section>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-[#e7e9ea] mb-1">
            Reminder Frequency
          </h2>
          <p className="text-sm text-slate-500 dark:text-[#8b98a5] mb-4">
            How often to send a push notification when you have cards due.
            <br />
            <span className="text-xs text-slate-400 dark:text-[#8b98a5]">
              Note: Sub-daily intervals require a Vercel Pro plan. On Hobby, the cron runs once daily.
            </span>
          </p>
          <form
            action={updateReminderInterval}
            className="rounded-xl border border-slate-200 dark:border-[#38444d] bg-white dark:bg-[#1e2732] px-5 py-4 shadow-sm space-y-4"
          >
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {INTERVAL_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-center gap-2.5 cursor-pointer rounded-lg border px-3 py-2.5 text-sm transition ${
                    currentInterval === opt.value
                      ? "border-indigo-500 dark:border-[#1d9bf0] bg-indigo-50 dark:bg-[#1d3a4f] text-indigo-700 dark:text-[#1d9bf0]"
                      : "border-slate-200 dark:border-[#38444d] text-slate-700 dark:text-[#e7e9ea] hover:border-slate-300 dark:hover:border-[#8b98a5]"
                  }`}
                >
                  <input
                    type="radio"
                    name="reminder_interval_hours"
                    value={opt.value}
                    defaultChecked={currentInterval === opt.value}
                    className="accent-indigo-600 dark:accent-[#1d9bf0]"
                  />
                  {opt.label}
                </label>
              ))}
            </div>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 dark:bg-[#1d9bf0] px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 dark:hover:bg-[#1a8cd8] transition"
            >
              Save Preference
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
