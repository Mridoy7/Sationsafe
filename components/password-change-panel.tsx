"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";
import { changeLocalPassword, useCurrentSession } from "@/lib/local-auth";

export function PasswordChangePanel() {
  const router = useRouter();
  const session = useCurrentSession();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  function submitPassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!session) {
      setError("Please log in first.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const result = changeLocalPassword(session.id, password);
    if (result.error) {
      setError(result.error);
      return;
    }

    router.push(session.role === "product_admin" || session.role === "admin" ? "/admin" : "/dashboard");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <section className="w-full max-w-md rounded-md border border-slate-200 bg-white p-6 shadow-soft">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-md bg-blue-600 text-white">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-xl font-semibold text-slate-950">Change temporary password</h1>
            <p className="text-sm text-slate-600">Set your own password before continuing.</p>
          </div>
        </div>

        <form onSubmit={submitPassword} className="mt-6 grid gap-4">
          <label className="grid gap-1">
            <span className="text-sm font-medium text-slate-700">New password</span>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="focus-ring rounded-md border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="grid gap-1">
            <span className="text-sm font-medium text-slate-700">Confirm password</span>
            <input
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="focus-ring rounded-md border border-slate-300 px-3 py-2"
            />
          </label>

          {error ? (
            <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            className="focus-ring rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Save password
          </button>
        </form>
      </section>
    </main>
  );
}
