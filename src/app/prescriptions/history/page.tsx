"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell, type DashboardShellUser } from "@/components/DashboardShell";
import { formatCurrencyCents } from "@/lib/pricing";

interface RxRow {
  id: string;
  rxNumber: string;
  stage: string;
  priority: string;
  paymentStatus: string;
  totalCents: number;
  createdAt: string;
  branch: { code: string };
  patientClinic: { name: string };
}

export default function PrescriptionHistoryPage() {
  const [user, setUser] = useState<DashboardShellUser | null>(null);
  const [prescriptions, setPrescriptions] = useState<RxRow[]>([]);
  const [stageFilter, setStageFilter] = useState("ALL");

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/me"),
      fetch(`/api/prescriptions?stage=${stageFilter}`),
    ]).then(async ([meRes, rxRes]) => {
      if (meRes.status === 401) {
        window.location.href = "/login";
        return;
      }
      setUser((await meRes.json()).user);
      setPrescriptions((await rxRes.json()).prescriptions || []);
    });
  }, [stageFilter]);

  if (!user) return <div className="p-8 text-sm text-slate-500">Loading...</div>;

  return (
    <DashboardShell
      user={user}
      title="Prescription History"
      subtitle="Filterable ledger of prescriptions within your authorized scope."
    >
      <div className="flex items-center gap-3">
        <label className="text-xs font-semibold uppercase text-slate-600">
          Stage Filter:
        </label>
        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
        >
          <option value="ALL">All Stages</option>
          <option value="RECEIVED">RECEIVED</option>
          <option value="INSURANCE_CHECK">INSURANCE_CHECK</option>
          <option value="COMPOUNDING_PACKING">COMPOUNDING_PACKING</option>
          <option value="PHARMACIST_VERIFY">PHARMACIST_VERIFY</option>
          <option value="READY_FOR_PICKUP">READY_FOR_PICKUP</option>
          <option value="DISPENSED">DISPENSED</option>
        </select>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Rx #</th>
                <th className="px-4 py-3">Hub</th>
                <th className="px-4 py-3">Patient / Clinic</th>
                <th className="px-4 py-3">Stage</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {prescriptions.map((rx) => (
                <tr key={rx.id}>
                  <td className="px-4 py-3 font-mono font-semibold">
                    {rx.rxNumber}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">
                    {rx.branch.code}
                  </td>
                  <td className="px-4 py-3">{rx.patientClinic.name}</td>
                  <td className="px-4 py-3 font-mono text-xs">{rx.stage}</td>
                  <td className="px-4 py-3 font-mono text-xs">
                    {rx.paymentStatus}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">
                    {formatCurrencyCents(rx.totalCents)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/prescriptions/${rx.id}`}
                      className="text-xs font-semibold text-emerald-900 hover:underline"
                    >
                      Open →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
