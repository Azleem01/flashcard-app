"use client";

import { useState, useTransition } from "react";
import { savePushSubscription, deletePushSubscription } from "@/app/actions/push";

/** Convert a base64 VAPID public key to the Uint8Array that PushManager expects. */
function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  const output = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i++) {
    output[i] = rawData.charCodeAt(i);
  }
  return output;
}

interface PushToggleProps {
  initialEndpoint: string | null;
}

export function PushToggle({ initialEndpoint }: PushToggleProps) {
  const [endpoint, setEndpoint] = useState<string | null>(initialEndpoint);
  const [error, setError] = useState<string | null>(null);
  const [testSent, setTestSent] = useState(false);
  const [isPending, startTransition] = useTransition();

  const isEnabled = !!endpoint;

  async function enable() {
    setError(null);
    setTestSent(false);

    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      setError("Web Push is not supported in this browser.");
      return;
    }

    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      setError("Notification permission denied. Enable it in browser settings.");
      return;
    }

    try {
      const registration = await navigator.serviceWorker.ready;
      const sub = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(
          process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!
        ),
      });

      const json = sub.toJSON() as {
        endpoint: string;
        keys: { p256dh: string; auth: string };
      };

      startTransition(async () => {
        await savePushSubscription(json);
        setEndpoint(json.endpoint);
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to subscribe.");
    }
  }

  async function disable() {
    if (!endpoint) return;
    setError(null);
    setTestSent(false);

    try {
      const registration = await navigator.serviceWorker.ready;
      const sub = await registration.pushManager.getSubscription();
      await sub?.unsubscribe();

      startTransition(async () => {
        await deletePushSubscription(endpoint);
        setEndpoint(null);
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to unsubscribe.");
    }
  }

  async function sendTest() {
    setTestSent(false);
    setError(null);
    try {
      const res = await fetch("/api/push/send", { method: "POST" });
      if (!res.ok) {
        const body = await res.json();
        setError(body.error ?? "Failed to send test notification.");
      } else {
        setTestSent(true);
      }
    } catch {
      setError("Network error sending test notification.");
    }
  }

  return (
    <div className="space-y-4">
      {/* iOS constraint notice */}
      <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
        <strong>iOS users:</strong> Web Push only works for PWAs added to your
        Home Screen (iOS 16.4+). It does <em>not</em> work in the mobile Safari
        browser tab. Tap the Share button → "Add to Home Screen" first.
      </div>

      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <div>
          <p className="font-medium text-slate-900">Study Reminders</p>
          <p className="text-sm text-slate-500">
            {isEnabled
              ? "Push notifications are enabled."
              : "Get notified when cards are due for review."}
          </p>
        </div>

        <button
          type="button"
          onClick={isEnabled ? disable : enable}
          disabled={isPending}
          aria-pressed={isEnabled}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 ${
            isEnabled ? "bg-indigo-600" : "bg-slate-200"
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow ring-0 transition-transform duration-200 ${
              isEnabled ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </button>
      </div>

      {isEnabled && (
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={sendTest}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
          >
            Send Test Notification
          </button>
          {testSent && (
            <span className="text-sm text-green-600 font-medium">
              Notification sent!
            </span>
          )}
        </div>
      )}

      {error && (
        <p className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
