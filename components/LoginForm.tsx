"use client";

import { useActionState } from "react";
import { login, signup } from "@/app/actions/auth";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function LoginFormInner() {
  const [, loginAction, loginPending] = useActionState(
    async (_: unknown, formData: FormData) => {
      await login(formData);
    },
    null
  );
  const [, signupAction, signupPending] = useActionState(
    async (_: unknown, formData: FormData) => {
      await signup(formData);
    },
    null
  );

  const searchParams = useSearchParams();
  const error = searchParams.get("error");
  const message = searchParams.get("message");

  return (
    <div className="bg-white dark:bg-[#1e2732] rounded-2xl shadow-sm border border-slate-200 dark:border-[#38444d] p-8">
      {error && (
        <div className="mb-4 rounded-lg bg-red-50 dark:bg-red-900/20 px-4 py-3 text-sm text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800">
          {error}
        </div>
      )}
      {message && (
        <div className="mb-4 rounded-lg bg-green-50 dark:bg-green-900/20 px-4 py-3 text-sm text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800">
          {message}
        </div>
      )}

      <form className="space-y-4">
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-slate-700 dark:text-[#e7e9ea] mb-1"
          >
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="w-full rounded-lg border border-slate-300 dark:border-[#38444d] bg-white dark:bg-[#253341] px-3 py-2 text-sm text-slate-900 dark:text-[#e7e9ea] outline-none focus:border-indigo-500 dark:focus:border-[#1d9bf0] focus:ring-2 focus:ring-indigo-200 dark:focus:ring-[#1d9bf0]/20 transition placeholder:text-slate-400 dark:placeholder:text-[#8b98a5]"
          />
        </div>
        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-slate-700 dark:text-[#e7e9ea] mb-1"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            minLength={6}
            className="w-full rounded-lg border border-slate-300 dark:border-[#38444d] bg-white dark:bg-[#253341] px-3 py-2 text-sm text-slate-900 dark:text-[#e7e9ea] outline-none focus:border-indigo-500 dark:focus:border-[#1d9bf0] focus:ring-2 focus:ring-indigo-200 dark:focus:ring-[#1d9bf0]/20 transition placeholder:text-slate-400 dark:placeholder:text-[#8b98a5]"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            formAction={loginAction}
            disabled={loginPending || signupPending}
            className="flex-1 rounded-lg bg-indigo-600 dark:bg-[#1d9bf0] px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 dark:hover:bg-[#1a8cd8] disabled:opacity-50 transition"
          >
            {loginPending ? "Signing in…" : "Sign in"}
          </button>
          <button
            type="submit"
            formAction={signupAction}
            disabled={loginPending || signupPending}
            className="flex-1 rounded-lg border border-slate-300 dark:border-[#38444d] px-4 py-2 text-sm font-semibold text-slate-700 dark:text-[#e7e9ea] hover:bg-slate-50 dark:hover:bg-[#253341] disabled:opacity-50 transition"
          >
            {signupPending ? "Signing up…" : "Sign up"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function LoginForm() {
  return (
    <Suspense fallback={null}>
      <LoginFormInner />
    </Suspense>
  );
}
