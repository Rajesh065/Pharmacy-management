"use client";

import { useEffect, useState } from "react";
import { DashboardShell, type DashboardShellUser } from "@/components/DashboardShell";

interface TicketRow {
  id: string;
  ticketNumber: string;
  subject: string;
  category: string;
  priority: string;
  status: string;
  resolutionNote: string | null;
}

export default function SupportPage() {
  const [user, setUser] = useState<DashboardShellUser | null>(null);
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("REFILL");

  async function load() {
    const [meRes, tRes] = await Promise.all([
      fetch("/api/auth/me"),
      fetch("/api/tickets"),
    ]);
    if (meRes.status === 401) {
      window.location.href = "/login";
      return;
    }
    setUser((await meRes.json()).user);
    setTickets((await tRes.json()).tickets || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function createTicket(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, description, category, priority: "MEDIUM" }),
    });
    if (res.ok) {
      setSubject("");
      setDescription("");
      load();
    }
  }

  if (!user) return <div className="p-8 text-sm text-slate-500">Loading...</div>;

  return (
    <DashboardShell user={user} title="Support Center" subtitle="Submit refill, insurance, or compliance requests.">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form onSubmit={createTicket} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 lg:col-span-5">
          <h2 className="text-base font-semibold text-slate-900">New Support / Refill Ticket</h2>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="REFILL">Refill Request</option>
              <option value="INSURANCE">Insurance / Copay</option>
              <option value="BILLING">Billing</option>
              <option value="COMPLIANCE">Compliance</option>
              <option value="GENERAL">General</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">Subject</label>
            <input
              required
              minLength={4}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">Description</label>
            <textarea
              required
              minLength={10}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <button type="submit" className="rounded-lg bg-emerald-900 px-4 py-2 text-sm font-semibold text-white">
            Submit Ticket
          </button>
        </form>

        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3 lg:col-span-7">
          <h2 className="text-base font-semibold text-slate-900">Your Tickets</h2>
          {tickets.map((t) => (
            <div key={t.id} className="rounded-lg border border-slate-200 p-3 text-sm">
              <div className="flex items-center justify-between font-mono text-xs text-slate-500">
                <span>{t.ticketNumber} · {t.category}</span>
                <span className="font-semibold text-emerald-900">{t.status}</span>
              </div>
              <div className="mt-1 font-medium text-slate-900">{t.subject}</div>
              {t.resolutionNote && (
                <div className="mt-1 text-xs text-slate-600">Resolution: {t.resolutionNote}</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
