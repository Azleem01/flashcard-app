import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendPushToMany } from "@/lib/push";

// Vercel Cron invokes this route via GET with:
//   Authorization: Bearer <CRON_SECRET>
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();
  const now = new Date();
  const nowISO = now.toISOString();

  // Find users with at least one card due
  const { data: dueRows, error: dueError } = await supabase
    .from("user_card_progress")
    .select("user_id")
    .lte("next_review_due", nowISO);

  if (dueError) {
    return NextResponse.json({ error: dueError.message }, { status: 500 });
  }

  if (!dueRows?.length) {
    return NextResponse.json({ notified: 0, message: "No cards due" });
  }

  const allDueUserIds = [...new Set(dueRows.map((r) => r.user_id))];

  // Fetch profiles to filter by per-user interval
  const { data: profiles, error: profileError } = await supabase
    .from("profiles")
    .select("id, reminder_interval_hours, last_notified_at")
    .in("id", allDueUserIds);

  if (profileError) {
    return NextResponse.json({ error: profileError.message }, { status: 500 });
  }

  // Only notify users whose interval has elapsed since last_notified_at
  const eligibleIds = (profiles ?? [])
    .filter((p) => {
      if (!p.last_notified_at) return true;
      const intervalMs = (p.reminder_interval_hours ?? 24) * 60 * 60 * 1000;
      return now.getTime() - new Date(p.last_notified_at).getTime() >= intervalMs;
    })
    .map((p) => p.id);

  if (!eligibleIds.length) {
    return NextResponse.json({ notified: 0, message: "All users notified recently" });
  }

  // Fetch push subscriptions for eligible users
  const { data: subs, error: subError } = await supabase
    .from("push_subscriptions")
    .select("endpoint, p256dh, auth, user_id")
    .in("user_id", eligibleIds);

  if (subError) {
    return NextResponse.json({ error: subError.message }, { status: 500 });
  }

  if (!subs?.length) {
    return NextResponse.json({
      notified: 0,
      message: "No push subscriptions for eligible users",
    });
  }

  const { sent, failed } = await sendPushToMany(subs, {
    title: "FlashCards — Cards Due",
    body: "You have cards ready for review. Tap to start studying!",
    url: "/dashboard",
  });

  // Update last_notified_at for users we successfully sent to
  const notifiedUserIds = [...new Set(
    subs.map((s) => (s as { user_id: string }).user_id)
  )];
  await supabase
    .from("profiles")
    .update({ last_notified_at: nowISO })
    .in("id", notifiedUserIds);

  return NextResponse.json({ notified: sent, failed });
}
