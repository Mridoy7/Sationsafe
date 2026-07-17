"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { signInLocal } from "@/lib/local-auth";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { error: signInError, mustChangePassword } = signInLocal(email, password);

      if (signInError) {
        setError(signInError);
        return;
      }

      router.push(mustChangePassword ? "/account/password" : "/dashboard");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
            : "Unable to sign in. Check the email and password."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-md bg-blue-600 text-white">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-2xl font-semibold text-slate-950">StationSafe</h1>
          <p className="text-sm text-slate-600">Product admin, business admin, and staff login</p>
        </div>
      </div>

      <label className="grid gap-1">
        <span className="text-sm font-medium text-slate-700">Email</span>
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="focus-ring rounded-md border border-slate-300 px-3 py-2"
        placeholder="staff@example.com"
      />
      </label>

      <label className="grid gap-1">
        <span className="text-sm font-medium text-slate-700">Password</span>
        <input
          type="password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="focus-ring rounded-md border border-slate-300 px-3 py-2"
        placeholder="********"
      />

      <div className="rounded-md border border-blue-100 bg-blue-50 px-3 py-2 text-xs leading-5 text-blue-800">
        <p className="font-semibold">Product admin: admin@stationsafe.local / admin123</p>
        <p>Demo staff: staff@stationsafe.local / staff123</p>
      </div>
      </label>

      {error ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={loading}
        className="focus-ring rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {loading ? "Signing in..." : "Log in"}
      </button>
    </form>
  );
}
