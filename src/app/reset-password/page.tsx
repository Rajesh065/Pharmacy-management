"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

function ResetPasswordForm() {
  const params = useSearchParams();
  const [token, setToken] = useState(params.get("token") || "");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    const data = await res.json();
    setStatus({
      ok: res.ok,
      text: res.ok ? data.message : data.error || "Reset failed",
    });
  }

  return (
    <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      <h1 className="text-xl font-bold text-slate-900">Reset Password</h1>
      {status && (
        <div
          className={`mt-4 rounded-lg p-3 text-sm ${
            status.ok
              ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {status.text}
        </div>
      )}
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <input
          required
          type="text"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Reset token"
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-mono focus:border-emerald-800 focus:outline-none"
        />
        <input
          required
          minLength={8}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="New password (min 8 chars)"
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-800 focus:outline-none"
        />
        <button
          type="submit"
          className="w-full rounded-lg bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          Update Password
        </button>
      </form>
      <p className="mt-4 text-center text-xs text-slate-600">
        <Link href="/login" className="text-emerald-900 hover:underline">
          Return to Sign In
        </Link>
      </p>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 mx-auto flex w-full max-w-md items-center px-4 py-12">
        <Suspense fallback={<div className="text-sm text-slate-500">Loading...</div>}>
          <ResetPasswordForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
