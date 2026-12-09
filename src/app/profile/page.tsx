"use client";

import { useEffect, useState } from "react";
import { DashboardShell, type DashboardShellUser } from "@/components/DashboardShell";

export default function ProfilePage() {
  const [user, setUser] = useState<(DashboardShellUser & { phone?: string | null; licenseNumber?: string | null }) | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/profile").then(async (res) => {
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      const data = await res.json();
      setUser(data.user);
      setName(data.user.name);
      setPhone(data.user.phone || "");
    });
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaved(false);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone }),
    });
    if (res.ok) setSaved(true);
  }

  if (!user) return <div className="p-8 text-sm text-slate-500">Loading...</div>;

  return (
    <DashboardShell user={user} title="User Profile" subtitle="Manage your clinical contact details.">
      <form onSubmit={save} className="max-w-lg rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        {saved && (
          <div className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-900">
            Profile updated.
          </div>
        )}
        <div>
          <label className="block text-xs font-semibold uppercase text-slate-600">Full Name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-slate-600">Phone</label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="text-xs text-slate-500 font-mono">
          Role: {user.role} {user.licenseNumber ? `· License: ${user.licenseNumber}` : ""}
        </div>
        <button type="submit" className="rounded-lg bg-emerald-900 px-4 py-2 text-sm font-semibold text-white">
          Save Profile
        </button>
      </form>
    </DashboardShell>
  );
}
