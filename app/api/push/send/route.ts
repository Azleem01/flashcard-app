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

  const { data: subscriptions, error } = await supabase
    .from("push_subscriptions")
    .select("endpoint, p256dh, auth")
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!subscriptions?.length) {
    return NextResponse.json(
      { error: "No push subscriptions found for this user" },
      { status: 404 }
    );
  }

  const { sent, failed } = await sendPushToMany(subscriptions, {
    title: "FlashCards — Study Reminder",
    body: "You have cards due for review. Tap to start studying!",
    url: "/dashboard",
  });

  return NextResponse.json({ sent, failed });
}
