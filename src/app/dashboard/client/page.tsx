"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/DashboardShell";
import { formatCurrencyCents } from "@/lib/pricing";

interface ClientPayload {
  user: { id: string; name: string; email: string; role: string };
  metrics: {
    totalPrescriptions: number;
    readyForPickup: number;
    totalQuotes: number;
    openTickets: number;
  };
  prescriptions: Array<{
    id: string;
    rxNumber: string;
    stage: string;
    totalCents: number;
    paymentStatus: string;
    branch: { name: string; code: string };
    patientClinic: { name: string };
  }>;
  quotes: Array<{
    id: string;
    quoteNumber: string;
    status: string;
    totalCents: number;
    branch: { code: string };
  }>;
}

export default function ClientDashboardPage() {
  const [data, setData] = useState<ClientPayload | null>(null);
  const [quoteMsg, setQuoteMsg] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/dashboard");
    if (res.status === 401 || res.status === 403) {
      window.location.href = "/access-denied";
      return;
    }
    setData(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function respondQuote(
    id: string,
    action: "ACCEPT" | "PAY_SUCCEEDED" | "PAY_FAILED" | "DECLINE"
  ) {
    setQuoteMsg(null);
    const res = await fetch(`/api/quotes/${id}/respond`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      setQuoteMsg(`Quote updated (${action}).`);
      load();
    }
  }

  if (!data) {
    return (
      <div className="p-8 text-sm text-slate-500">
        Loading Patient / Partner Clinic Portal...
      </div>
    );
  }

  return (
    <DashboardShell
      user={data.user}
      title="Patient & Partner Clinic Portal"
      subtitle="Track your active prescriptions, delivery milestones, and shared copay quotes."
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">
            Active Prescriptions
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums">
            {data.metrics.totalPrescriptions}
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5">
          <div className="text-xs font-semibold uppercase text-emerald-900">
            Ready for Pickup
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-emerald-900">
            {data.metrics.readyForPickup}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">
            Shared Quotes
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums">
            {data.metrics.totalQuotes}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">
            Open Refill Tickets
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums">
            {data.metrics.openTickets}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Your Prescriptions &amp; Refill Status
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2">Rx #</th>
                <th className="px-3 py-2">Profile / Clinic</th>
                <th className="px-3 py-2">Dispensary</th>
                <th className="px-3 py-2">Stage</th>
                <th className="px-3 py-2">Copay Status</th>
                <th className="px-3 py-2 text-right">Balance</th>
                <th className="px-3 py-2 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.prescriptions.map((rx) => (
                <tr key={rx.id}>
                  <td className="px-3 py-2.5 font-mono font-semibold">
                    {rx.rxNumber}
                  </td>
                  <td className="px-3 py-2.5">{rx.patientClinic.name}</td>
                  <td className="px-3 py-2.5 font-mono text-xs">
                    {rx.branch.code}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-xs">{rx.stage}</td>
                  <td className="px-3 py-2.5 font-mono text-xs">
                    {rx.paymentStatus}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                    {formatCurrencyCents(rx.totalCents)}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <Link
                      href={`/prescriptions/${rx.id}`}
                      className="text-xs font-semibold text-emerald-900 hover:underline"
                    >
                      View Timeline →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Shared Copay &amp; Supply Quotes (Sandbox Checkout)
        </h2>
        {quoteMsg && (
          <div className="mt-3 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-900">
            {quoteMsg}
          </div>
        )}
        <div className="mt-4 space-y-3">
          {data.quotes.map((q) => (
            <div
              key={q.id}
              className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="font-mono text-sm font-semibold text-slate-900">
                  {q.quoteNumber} · {q.branch.code}
                </div>
                <div className="mt-1 font-mono text-xs text-slate-600">
                  Status: {q.status} · Total:{" "}
                  {formatCurrencyCents(q.totalCents)}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => respondQuote(q.id, "PAY_SUCCEEDED")}
                  className="rounded-lg bg-emerald-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  Pay Sandbox (Succeeded)
                </button>
                <button
                  type="button"
                  onClick={() => respondQuote(q.id, "PAY_FAILED")}
                  className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900"
                >
                  Simulate Failed
                </button>
                <button
                  type="button"
                  onClick={() => respondQuote(q.id, "DECLINE")}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  Decline
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
