"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

function VerifyEmailForm() {
  const params = useSearchParams();
  const [token, setToken] = useState(params.get("token") || "");
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    const data = await res.json();
    setStatus({
      ok: res.ok,
      text: res.ok ? data.message : data.error || "Verification failed",
    });
  }

  return (
    <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      <h1 className="text-xl font-bold text-slate-900">Email Verification</h1>
      <p className="mt-1 text-xs text-slate-600">
        Paste your verification token from DEV_OUTBOX or email link.
      </p>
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
      <form onSubmit={handleVerify} className="mt-5 space-y-4">
        <input
          required
          type="text"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Verification token"
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-mono focus:border-emerald-800 focus:outline-none"
        />
        <button
          type="submit"
          className="w-full rounded-lg bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          Verify Email
        </button>
      </form>
      <p className="mt-4 text-center text-xs">
        <Link href="/login" className="text-emerald-900 hover:underline">
          Proceed to Sign In
        </Link>
      </p>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 mx-auto flex w-full max-w-md items-center px-4 py-12">
        <Suspense fallback={<div className="text-sm text-slate-500">Loading...</div>}>
          <VerifyEmailForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
