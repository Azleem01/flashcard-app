import webpush from "web-push";

export interface PushSub {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export interface PushPayload {
  title: string;
  body: string;
  url?: string;
}

function initVapid() {
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT!,
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!
  );
}

export async function sendPush(sub: PushSub, payload: PushPayload) {
  initVapid();
  return webpush.sendNotification(
    { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
    JSON.stringify(payload)
  );
}

/** Send to multiple subscribers; returns counts of successes and failures. */
export async function sendPushToMany(
  subs: PushSub[],
  payload: PushPayload
): Promise<{ sent: number; failed: number }> {
  initVapid();
  const results = await Promise.allSettled(subs.map((s) => sendPush(s, payload)));
  return {
    sent: results.filter((r) => r.status === "fulfilled").length,
    failed: results.filter((r) => r.status === "rejected").length,
  };
}
