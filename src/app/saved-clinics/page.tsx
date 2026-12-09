"use client";

import { useEffect, useState } from "react";
import { DashboardShell, type DashboardShellUser } from "@/components/DashboardShell";

interface ClinicItem {
  id: string;
  name: string;
  type: string;
  email: string;
  phone: string;
  address: string;
  insurancePlan: string | null;
  branch: { code: string; name: string };
  savedBy: Array<{ id: string }>;
}

export default function SavedClinicsPage() {
  const [user, setUser] = useState<DashboardShellUser | null>(null);
  const [clinics, setClinics] = useState<ClinicItem[]>([]);

  async function load() {
    const [meRes, cRes] = await Promise.all([
      fetch("/api/auth/me"),
      fetch("/api/clinics"),
    ]);
    if (meRes.status === 401) {
      window.location.href = "/login";
      return;
    }
    setUser((await meRes.json()).user);
    setClinics((await cRes.json()).clinics || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleSave(clinicId: string) {
    await fetch("/api/clinics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clinicId }),
    });
    load();
  }

  if (!user) return <div className="p-8 text-sm text-slate-500">Loading...</div>;

  return (
    <DashboardShell
      user={user}
      title="Saved Clinics & Patient Accounts"
      subtitle="Scoped partner clinics and patient profiles accessible to your account."
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {clinics.map((c) => {
          const isSaved = c.savedBy.length > 0;
          return (
            <div
              key={c.id}
              className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                    {c.type}
                  </span>
                  <span className="font-mono text-xs text-emerald-900">
                    {c.branch.code}
                  </span>
                </div>
                <h2 className="mt-2 text-base font-semibold text-slate-900">
                  {c.name}
                </h2>
                <p className="mt-1 text-xs text-slate-600">{c.address}</p>
                <p className="mt-1 font-mono text-xs text-slate-500">
                  {c.email} · {c.phone}
                </p>
                {c.insurancePlan && (
                  <p className="mt-1 text-xs text-emerald-800">
                    Plan: {c.insurancePlan}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => toggleSave(c.id)}
                className={`self-start rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  isSaved
                    ? "bg-emerald-900 text-white"
                    : "border border-slate-300 text-slate-700"
                }`}
              >
                {isSaved ? "Saved Account" : "Save Account"}
              </button>
            </div>
          );
        })}
      </div>
    </DashboardShell>
  );
}
