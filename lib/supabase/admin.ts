import { createClient } from "@supabase/supabase-js";

// Service-role client — bypasses RLS entirely.
// Only use in trusted server-side code (cron jobs, admin tooling).
// Never import this module from a Client Component or expose the key to the browser.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}
