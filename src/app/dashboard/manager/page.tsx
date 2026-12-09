"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/DashboardShell";
import { formatCurrencyCents } from "@/lib/pricing";

interface ManagerPayload {
  user: { id: string; name: string; email: string; role: string; branchId?: string | null };
  metrics: {
    totalPrescriptions: number;
    pendingVerification: number;
    readyForPickup: number;
    lowStockCount: number;
  };
  prescriptions: Array<{
    id: string;
    rxNumber: string;
    stage: string;
    priority: string;
    totalCents: number;
    controlledVerified: boolean;
    patientClinic: { name: string };
    pharmacist: { name: string } | null;
  }>;
  batches: Array<{
    id: string;
    lotNumber: string;
    quantityOnHand: number;
    reorderThreshold: number;
    expiryDate: string;
    medication: { name: string; ndc: string };
  }>;
}

export default function ManagerDashboardPage() {
  const [data, setData] = useState<ManagerPayload | null>(null);

  useEffect(() => {
    fetch("/api/dashboard").then(async (res) => {
      if (res.status === 401 || res.status === 403) {
        window.location.href = "/access-denied";
        return;
      }
      setData(await res.json());
    });
  }, []);

  if (!data) {
    return (
      <div className="p-8 text-sm text-slate-500">
        Loading Regional Branch Manager console...
      </div>
    );
  }

  return (
    <DashboardShell
      user={data.user}
      title="Regional Branch Manager Console"
      subtitle="Branch fulfillment velocity, pharmacist SLA queue, and lot inventory thresholds."
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">
            Branch Rx Queue
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums">
            {data.metrics.totalPrescriptions}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">
            Awaiting PharmD Verify
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-amber-800">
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
            Branch Low-Stock Lots
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-red-700">
            {data.metrics.lowStockCount}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <h2 className="text-base font-semibold text-slate-900">
            Branch Fulfillment &amp; Controlled-Dispense Queue
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2">Rx #</th>
                  <th className="px-3 py-2">Clinic / Patient</th>
                  <th className="px-3 py-2">Stage</th>
                  <th className="px-3 py-2">Pharmacist</th>
                  <th className="px-3 py-2 text-right">Total</th>
                  <th className="px-3 py-2 text-right">Open</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.prescriptions.map((rx) => (
                  <tr key={rx.id}>
                    <td className="px-3 py-2.5 font-mono font-semibold">
                      {rx.rxNumber}
                    </td>
                    <td className="px-3 py-2.5">{rx.patientClinic.name}</td>
                    <td className="px-3 py-2.5 font-mono text-xs">{rx.stage}</td>
                    <td className="px-3 py-2.5 text-xs text-slate-600">
                      {rx.pharmacist?.name || "Unassigned"}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                      {formatCurrencyCents(rx.totalCents)}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <Link
                        href={`/prescriptions/${rx.id}`}
                        className="text-xs font-semibold text-emerald-900 hover:underline"
                      >
                        Manage →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <h2 className="text-base font-semibold text-slate-900">
            Branch Batch / Lot Ledger
          </h2>
          <div className="mt-4 space-y-2.5">
            {data.batches.map((b) => {
              const low = b.quantityOnHand <= b.reorderThreshold;
              return (
                <div
                  key={b.id}
                  className={`rounded-lg border p-3 text-xs ${
                    low
                      ? "border-amber-300 bg-amber-50/50"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between font-semibold text-slate-900">
                    <span>{b.medication.name}</span>
                    <span className="font-mono tabular-nums">
                      Qty: {b.quantityOnHand}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between font-mono text-[11px] text-slate-500">
                    <span>{b.lotNumber}</span>
                    <span>
                      Exp: {new Date(b.expiryDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
