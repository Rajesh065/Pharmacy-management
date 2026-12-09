"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ShieldCheck, KeyRound, AlertCircle } from "lucide-react";

const DEMO_ACCOUNTS = [
  {
    role: "OWNER",
    label: "Owner / Chief Pharmacist",
    email: "owner@veridianrx.local",
    path: "/dashboard/owner",
  },
  {
    role: "ADMIN",
    label: "Admin Compliance & Ops",
    email: "admin@veridianrx.local",
    path: "/dashboard/admin",
  },
  {
    role: "MANAGER",
    label: "Regional Branch Manager",
    email: "manager@veridianrx.local",
    path: "/dashboard/manager",
  },
  {
    role: "PHARMACIST",
    label: "Licensed Pharmacist",
    email: "pharmacist@veridianrx.local",
    path: "/dashboard/pharmacist",
  },
  {
    role: "CLIENT",
    label: "Patient / Partner Clinic",
    email: "client@veridianrx.local",
    path: "/dashboard/client",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed");
        return;
      }
      const role = String(data.user?.role || "CLIENT").toLowerCase();
      router.push(`/dashboard/${role}`);
      router.refresh();
    } catch {
      setError("Network error while signing in");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(demoEmail: string) {
    setEmail(demoEmail);
    setPassword("DemoPass2026!");
    setError(null);
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 mx-auto flex w-full max-w-screen-xl items-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-900 text-white">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <h1 className="text-xl font-bold text-slate-900">
                  Sign In to VeridianRx
                </h1>
                <p className="text-xs text-slate-500">
                  DB-backed HTTP-only JWT session
                </p>
              </div>
            </div>

            {error && (
              <div className="mt-5 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="pharmacist@veridianrx.local"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-800 focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold uppercase text-slate-600">
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-emerald-900 hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-800 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              New patient or partner clinic?{" "}
              <Link
                href="/signup"
                className="font-semibold text-emerald-900 hover:underline"
              >
                Create Portal Account
              </Link>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-6">
            <div className="flex items-center gap-2 text-emerald-900">
              <KeyRound className="h-5 w-5" />
              <h2 className="text-base font-semibold text-slate-900">
                Demo Quick-Fill (All 5 Roles)
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Click any persona to populate credentials (password:{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-800">
                DemoPass2026!
              </code>
              ).
            </p>

            <div className="mt-5 space-y-2.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => fillDemo(acc.email)}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left transition-colors hover:border-emerald-700 hover:bg-emerald-50/50"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-emerald-900 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                        {acc.role}
                      </span>
                      <span className="text-sm font-semibold text-slate-900">
                        {acc.label}
                      </span>
                    </div>
                    <div className="mt-1 font-mono text-xs text-slate-500">
                      {acc.email}
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-emerald-900">
                    Fill →
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
