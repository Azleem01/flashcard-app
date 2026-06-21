import { createClient } from "@/lib/supabase/server";
import { sendPushToMany } from "@/lib/push";
import { NextResponse } from "next/server";

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: subscriptions, error: subError } = await supabase
    .from("push_subscriptions")
    .select("endpoint, p256dh, auth")
    .eq("user_id", user.id);

  if (subError) {
    return NextResponse.json({ error: subError.message }, { status: 500 });
  }

  if (!subscriptions?.length) {
    return NextResponse.json(
      { error: "No push subscription found. Toggle notifications off and on again to re-subscribe." },
      { status: 404 }
    );
  }

  // Count cards due now for this user
  const now = new Date().toISOString();
  const { count: dueCount } = await supabase
    .from("user_card_progress")
    .select("card_id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .lte("next_review_due", now);

  const dueText =
    dueCount && dueCount > 0
      ? `You have ${dueCount} card${dueCount !== 1 ? "s" : ""} due for review right now!`
      : "Your scheduled reminders are working. Cards will appear here when due.";

  const { sent, failed } = await sendPushToMany(subscriptions, {
    title: "FlashCards — Test Notification",
    body: dueText,
    url: "/dashboard",
  });

  if (sent === 0) {
    return NextResponse.json(
      { error: `Notification failed (${failed} failed). Your subscription may be stale — toggle notifications off and on to renew it.` },
      { status: 500 }
    );
  }

  return NextResponse.json({ sent, failed });
}
