"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateReminderInterval(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const hours = Number(formData.get("reminder_interval_hours"));
  const validIntervals = [1, 2, 4, 6, 12, 24];
  if (!validIntervals.includes(hours)) throw new Error("Invalid interval");

  const { error } = await supabase
    .from("profiles")
    .update({ reminder_interval_hours: hours })
    .eq("id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/profile");
}
