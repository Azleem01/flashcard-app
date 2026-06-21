import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendPushToMany } from "@/lib/push";

// Vercel Cron invokes this route via GET and sends:
//   Authorization: Bearer <CRON_SECRET>
// Set CRON_SECRET in your Vercel project environment variables.
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();
  const now = new Date().toISOString();

  // Find all distinct users with at least one card due (bypasses RLS via admin client)
  const { data: dueRows, error: dueError } = await supabase
    .from("user_card_progress")
    .select("user_id")
    .lte("next_review_due", now);

  if (dueError) {
    return NextResponse.json({ error: dueError.message }, { status: 500 });
  }

  if (!dueRows?.length) {
    return NextResponse.json({ notified: 0, message: "No cards due" });
  }

  const userIds = [...new Set(dueRows.map((r) => r.user_id))];

  // Fetch push subscriptions for those users
  const { data: subs, error: subError } = await supabase
    .from("push_subscriptions")
    .select("endpoint, p256dh, auth")
    .in("user_id", userIds);

  if (subError) {
    return NextResponse.json({ error: subError.message }, { status: 500 });
  }

  if (!subs?.length) {
    return NextResponse.json({
      notified: 0,
      message: "No push subscriptions for users with due cards",
    });
  }

  const { sent, failed } = await sendPushToMany(subs, {
    title: "FlashCards — Cards Due",
    body: "You have cards ready for review. Tap to start studying!",
    url: "/dashboard",
  });

  return NextResponse.json({ notified: sent, failed });
}
