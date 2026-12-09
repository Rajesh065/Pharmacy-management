"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { formatCurrencyCents } from "@/lib/pricing";

interface AdminPayload {
  user: { id: string; name: string; email: string; role: string };
  metrics: {
    totalPrescriptions: number;
    openTickets: number;
    lowStockCount: number;
    totalQuotes: number;
  };
  tickets: Array<{
    id: string;
    ticketNumber: string;
    subject: string;
    category: string;
    priority: string;
    status: string;
  }>;
}

interface AdminRulesData {
  users: Array<{
    id: string;
    name: string;
    email: string;
    role: string;
    licenseNumber: string | null;
    emailVerified: boolean;
    active: boolean;
  }>;
  billingRecords: Array<{
    id: string;
    referenceCode: string;
    amountCents: number;
    status: string;
    branch: { code: string };
  }>;
}

export default function AdminDashboardPage() {
  const [dash, setDash] = useState<AdminPayload | null>(null);
  const [adminData, setAdminData] = useState<AdminRulesData | null>(null);

  async function load() {
    const [dRes, aRes] = await Promise.all([
      fetch("/api/dashboard"),
      fetch("/api/admin/rules"),
    ]);
    if (dRes.status === 401 || aRes.status === 403) {
      window.location.href = "/access-denied";
      return;
    }
    setDash(await dRes.json());
    setAdminData(await aRes.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function resolveTicket(id: string) {
    await fetch("/api/tickets", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        status: "RESOLVED",
        resolutionNote: "Resolved by Compliance & Ops Admin",
      }),
    });
    load();
  }

  if (!dash || !adminData) {
    return (
      <div className="p-8 text-sm text-slate-500">
        Loading Admin Compliance &amp; Ops console...
      </div>
    );
  }

  return (
    <DashboardShell
      user={dash.user}
      title="Admin Pharmacy Compliance & Ops"
      subtitle="Branch & supplier moderation, staff provisioning directory, billing disputes, and support resolution."
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">
            Provisioned Accounts
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums">
            {adminData.users.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">
            Open Compliance Tickets
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-amber-800">
            {dash.metrics.openTickets}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">
            Low-Stock Batches
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums">
            {dash.metrics.lowStockCount}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">
            Network Quotes
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums">
            {dash.metrics.totalQuotes}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Pharmacist &amp; Clinic Provisioning Directory
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Email</th>
                <th className="px-3 py-2">Role</th>
                <th className="px-3 py-2">License #</th>
                <th className="px-3 py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {adminData.users.map((u) => (
                <tr key={u.id}>
                  <td className="px-3 py-2.5 font-medium text-slate-900">
                    {u.name}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-xs text-slate-600">
                    {u.email}
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-800">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-xs text-slate-600">
                    {u.licenseNumber || "—"}
                  </td>
                  <td className="px-3 py-2.5 text-xs">
                    {u.active ? "Active" : "Suspended"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Support &amp; Compliance Ticket Queue
          </h2>
          <div className="mt-4 space-y-3">
            {dash.tickets.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-sm"
              >
                <div>
                  <div className="font-mono text-xs text-slate-500">
                    {t.ticketNumber} · {t.category} · {t.priority}
                  </div>
                  <div className="font-medium text-slate-900">{t.subject}</div>
                </div>
                {t.status !== "RESOLVED" ? (
                  <button
                    type="button"
                    onClick={() => resolveTicket(t.id)}
                    className="rounded-lg bg-emerald-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    Resolve
                  </button>
                ) : (
                  <span className="font-mono text-xs text-emerald-800">
                    RESOLVED
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Billing &amp; Insurance Settlement Audit
          </h2>
          <div className="mt-4 space-y-2">
            {adminData.billingRecords.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
              >
                <div>
                  <span className="font-mono font-semibold">
                    {b.referenceCode}
                  </span>
                  <span className="ml-2 text-slate-500">{b.branch.code}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono">{b.status}</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {formatCurrencyCents(b.amountCents)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
