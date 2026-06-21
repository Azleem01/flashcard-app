"use client";

import { useState, useTransition } from "react";
import { savePushSubscription, deletePushSubscription } from "@/app/actions/push";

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
  const [testStatus, setTestStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [testMessage, setTestMessage] = useState<string>("");
  const [isPending, startTransition] = useTransition();

  const isEnabled = !!endpoint;

  async function enable() {
    setError(null);
    setTestStatus("idle");

    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      setError("Web Push is not supported in this browser.");
      return;
    }

    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      setError("Notification permission denied. Enable it in your browser settings and try again.");
      return;
    }

    try {
      const registration = await navigator.serviceWorker.ready;

      // Unsubscribe any stale subscription before creating a fresh one
      const existing = await registration.pushManager.getSubscription();
      if (existing) await existing.unsubscribe();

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
      setError(err instanceof Error ? err.message : "Failed to subscribe. Check browser permissions.");
    }
  }

  async function disable() {
    if (!endpoint) return;
    setError(null);
    setTestStatus("idle");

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
    setTestStatus("sending");
    setTestMessage("");
    try {
      const res = await fetch("/api/push/send", { method: "POST" });
      const body = await res.json();
      if (!res.ok) {
        setTestStatus("error");
        setTestMessage(body.error ?? "Failed to send notification.");
      } else {
        setTestStatus("sent");
        setTestMessage("Notification sent — check your device!");
      }
    } catch {
      setTestStatus("error");
      setTestMessage("Network error. Make sure you're connected.");
    }
  }

  return (
    <div className="space-y-4">
      {/* iOS notice */}
      <div className="rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/50 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
        <strong>iOS users:</strong> Web Push only works for PWAs added to your
        Home Screen (iOS 16.4+). Tap the Share button → &ldquo;Add to Home Screen&rdquo; first.
      </div>

      {/* Toggle row */}
      <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-[#38444d] bg-white dark:bg-[#1e2732] px-5 py-4 shadow-sm">
        <div>
          <p className="font-medium text-slate-900 dark:text-[#e7e9ea]">Study Reminders</p>
          <p className="text-sm text-slate-500 dark:text-[#8b98a5]">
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
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-[#1d9bf0] focus:ring-offset-2 dark:focus:ring-offset-[#1e2732] disabled:opacity-50 ${
            isEnabled ? "bg-indigo-600 dark:bg-[#1d9bf0]" : "bg-slate-200 dark:bg-[#38444d]"
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow ring-0 transition-transform duration-200 ${
              isEnabled ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </button>
      </div>

      {/* Test + status */}
      {isEnabled && (
        <div className="space-y-2">
          <button
            type="button"
            onClick={sendTest}
            disabled={testStatus === "sending"}
            className="rounded-lg border border-slate-300 dark:border-[#38444d] px-4 py-2 text-sm font-medium text-slate-700 dark:text-[#e7e9ea] hover:bg-slate-50 dark:hover:bg-[#253341] disabled:opacity-50 transition"
          >
            {testStatus === "sending" ? "Sending…" : "Send Test Notification"}
          </button>
          {testStatus === "sent" && (
            <p className="text-sm text-green-600 dark:text-green-400 font-medium">{testMessage}</p>
          )}
          {testStatus === "error" && (
            <p className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-4 py-3 text-sm text-red-700 dark:text-red-400">
              {testMessage}
            </p>
          )}
        </div>
      )}

      {error && (
        <p className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-4 py-3 text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
