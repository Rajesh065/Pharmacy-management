"use client";

import { useEffect, useState } from "react";
import { DashboardShell, type DashboardShellUser } from "@/components/DashboardShell";

interface NotificationRow {
  id: string;
  title: string;
  message: string;
  category: string;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationsPage() {
  const [user, setUser] = useState<DashboardShellUser | null>(null);
  const [items, setItems] = useState<NotificationRow[]>([]);

  async function load() {
    const [meRes, nRes] = await Promise.all([
      fetch("/api/auth/me"),
      fetch("/api/notifications"),
    ]);
    if (meRes.status === 401) {
      window.location.href = "/login";
      return;
    }
    setUser((await meRes.json()).user);
    setItems((await nRes.json()).notifications || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function markAllRead() {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    load();
  }

  if (!user) return <div className="p-8 text-sm text-slate-500">Loading...</div>;

  return (
    <DashboardShell user={user} title="Notifications" subtitle="Operational alerts, expiry warnings, and prescription updates.">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={markAllRead}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Mark All Read
        </button>
      </div>
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
            No notifications yet.
          </div>
        ) : (
          items.map((n) => (
            <div
              key={n.id}
              className={`rounded-xl border p-4 ${
                n.isRead ? "border-slate-200 bg-white" : "border-emerald-300 bg-emerald-50/40"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-emerald-900">
                  {n.category}
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  {new Date(n.createdAt).toLocaleString()}
                </span>
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-900">{n.title}</div>
              <p className="mt-1 text-xs text-slate-600">{n.message}</p>
            </div>
          ))
        )}
      </div>
    </DashboardShell>
  );
}
