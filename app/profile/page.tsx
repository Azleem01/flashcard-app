import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getActivePushSubscription } from "@/app/actions/push";
import { PushToggle } from "@/components/PushToggle";
import { logout } from "@/app/actions/auth";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const activeEndpoint = await getActivePushSubscription();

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
        <span className="text-sm font-medium text-slate-900">Profile</span>
      </nav>

      <main className="max-w-xl mx-auto px-6 py-10 space-y-10">
        {/* Account info */}
        <section>
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Account</h2>
          <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm space-y-3">
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">
                Email
              </p>
              <p className="text-sm text-slate-800 mt-0.5">{user!.email}</p>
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
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            Notifications
          </h2>
          <PushToggle initialEndpoint={activeEndpoint} />
        </section>
      </main>
    </div>
  );
}
