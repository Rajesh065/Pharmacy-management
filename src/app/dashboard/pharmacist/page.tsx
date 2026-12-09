"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/DashboardShell";
import { formatCurrencyCents } from "@/lib/pricing";

interface PharmacistPayload {
  user: { id: string; name: string; email: string; role: string; branchId?: string | null };
  metrics: {
    totalPrescriptions: number;
    pendingVerification: number;
    readyForPickup: number;
    totalQuotes: number;
  };
  prescriptions: Array<{
    id: string;
    rxNumber: string;
    stage: string;
    priority: string;
    interactionChecked: boolean;
    controlledVerified: boolean;
    totalCents: number;
    patientClinic: { id: string; name: string };
  }>;
  quotes: Array<{
    id: string;
    quoteNumber: string;
    status: string;
    totalCents: number;
    patientClinic: { name: string };
  }>;
}

export default function PharmacistDashboardPage() {
  const [data, setData] = useState<PharmacistPayload | null>(null);
  const [rxId, setRxId] = useState("");
  const [channel, setChannel] = useState("PHONE");
  const [summary, setSummary] = useState("");
  const [counselMsg, setCounselMsg] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/dashboard");
    if (res.status === 401 || res.status === 403) {
      window.location.href = "/access-denied";
      return;
    }
    const json = await res.json();
    setData(json);
    if (json.prescriptions?.[0]?.id && !rxId) {
      setRxId(json.prescriptions[0].id);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function submitCounseling(e: React.FormEvent) {
    e.preventDefault();
    setCounselMsg(null);
    const res = await fetch("/api/counseling", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prescriptionId: rxId,
        channel,
        durationMinutes: 10,
        summary,
        followUpRequired: false,
      }),
    });
    if (res.ok) {
      setSummary("");
      setCounselMsg("Counseling activity logged to clinical record.");
    }
  }

  if (!data) {
    return (
      <div className="p-8 text-sm text-slate-500">
        Loading Licensed Pharmacist workspace...
      </div>
    );
  }

  return (
    <DashboardShell
      user={data.user}
      title="Licensed Pharmacist Workspace"
      subtitle="Assigned prescription queue, clinical interaction verification, counseling logger, and copay quotes."
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">
            Assigned Rx Queue
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums">
            {data.metrics.totalPrescriptions}
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-5">
          <div className="text-xs font-semibold uppercase text-amber-800">
            Needs Clinical Verify
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-amber-900">
            {data.metrics.pendingVerification}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">
            Ready for Pickup
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-emerald-900">
            {data.metrics.readyForPickup}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">
            Active Quotes
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums">
            {data.metrics.totalQuotes}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <h2 className="text-base font-semibold text-slate-900">
            Active Dispensing Pipeline
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2">Rx #</th>
                  <th className="px-3 py-2">Priority</th>
                  <th className="px-3 py-2">Stage</th>
                  <th className="px-3 py-2">Guardrails</th>
                  <th className="px-3 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.prescriptions.map((rx) => (
                  <tr key={rx.id}>
                    <td className="px-3 py-2.5 font-mono font-semibold">
                      {rx.rxNumber}
                      <div className="font-sans text-xs font-normal text-slate-500">
                        {rx.patientClinic.name}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs">
                      {rx.priority}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs">{rx.stage}</td>
                    <td className="px-3 py-2.5 text-xs">
                      {rx.interactionChecked ? "Interaction OK" : "Needs Check"}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <Link
                        href={`/prescriptions/${rx.id}`}
                        className="rounded-lg bg-emerald-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        Verify / Advance
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <form
          onSubmit={submitCounseling}
          className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 lg:col-span-5"
        >
          <h2 className="text-base font-semibold text-slate-900">
            Log Patient Counseling Activity
          </h2>
          {counselMsg && (
            <div className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-900">
              {counselMsg}
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Prescription
            </label>
            <select
              value={rxId}
              onChange={(e) => setRxId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {data.prescriptions.map((rx) => (
                <option key={rx.id} value={rx.id}>
                  {rx.rxNumber} — {rx.patientClinic.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Channel
            </label>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="PHONE">Phone Consultation</option>
              <option value="IN_PERSON">In-Person Counter</option>
              <option value="VIDEO">Tele-Pharmacy Video</option>
              <option value="PORTAL">Secure Portal Note</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Clinical Summary
            </label>
            <textarea
              required
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Reviewed dosing schedule, GI side effects, and drug interactions..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-emerald-900 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Save Counseling Log
          </button>

          <div className="border-t border-slate-100 pt-4">
            <h3 className="text-xs font-semibold uppercase text-slate-500">
              Recent Branch Quotes
            </h3>
            <div className="mt-2 space-y-2">
              {data.quotes.map((q) => (
                <div
                  key={q.id}
                  className="flex items-center justify-between rounded bg-slate-50 px-3 py-2 text-xs"
                >
                  <span className="font-mono font-semibold">{q.quoteNumber}</span>
                  <span className="font-mono">{q.status}</span>
                  <span className="font-mono tabular-nums">
                    {formatCurrencyCents(q.totalCents)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </form>
      </div>
    </DashboardShell>
  );
}
