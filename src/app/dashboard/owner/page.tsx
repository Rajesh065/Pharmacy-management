"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/DashboardShell";
import { formatCurrencyCents } from "@/lib/pricing";
import { AlertTriangle, ShieldAlert, CheckCircle2, Mail } from "lucide-react";

interface OwnerData {
  user: { id: string; name: string; email: string; role: string };
  metrics: {
    totalPrescriptions: number;
    pendingVerification: number;
    lowStockCount: number;
    nearExpiryCount: number;
    totalRevenueCents: number;
  };
  prescriptions: Array<{
    id: string;
    rxNumber: string;
    stage: string;
    priority: string;
    totalCents: number;
    paymentStatus: string;
    branch: { code: string };
    patientClinic: { name: string };
  }>;
  batches: Array<{
    id: string;
    lotNumber: string;
    quantityOnHand: number;
    reorderThreshold: number;
    expiryDate: string;
    status: string;
    medication: { name: string; ndc: string };
    branch: { code: string };
  }>;
}

interface AdminRulesPayload {
  config: {
    taxRateBps: number;
    maxDiscountPercent: number;
    pharmacistCommissionBps: number;
    controlledSubstanceDualVerify: boolean;
  } | null;
  auditLogs: Array<{
    id: string;
    action: string;
    entityType: string;
    actorRole: string | null;
    createdAt: string;
  }>;
  devOutbox: Array<{
    id: string;
    toEmail: string;
    subject: string;
    type: string;
    tokenPreview: string | null;
    createdAt: string;
  }>;
  billingRecords: Array<{
    id: string;
    referenceCode: string;
    amountCents: number;
    commissionCents: number;
    status: string;
    branch: { code: string };
  }>;
}

export default function OwnerDashboardPage() {
  const [data, setData] = useState<OwnerData | null>(null);
  const [adminData, setAdminData] = useState<AdminRulesPayload | null>(null);
  const [taxRateBps, setTaxRateBps] = useState(625);
  const [maxDiscountPercent, setMaxDiscountPercent] = useState(35);
  const [commissionBps, setCommissionBps] = useState(450);
  const [dualVerify, setDualVerify] = useState(true);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const [dRes, aRes] = await Promise.all([
      fetch("/api/dashboard"),
      fetch("/api/admin/rules"),
    ]);
    if (dRes.status === 401 || aRes.status === 403) {
      window.location.href = "/access-denied";
      return;
    }
    const dJson = await dRes.json();
    const aJson = await aRes.json();
    setData(dJson);
    setAdminData(aJson);
    if (aJson.config) {
      setTaxRateBps(aJson.config.taxRateBps);
      setMaxDiscountPercent(aJson.config.maxDiscountPercent);
      setCommissionBps(aJson.config.pharmacistCommissionBps);
      setDualVerify(aJson.config.controlledSubstanceDualVerify);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function saveRules(e: React.FormEvent) {
    e.preventDefault();
    setSavedMsg(null);
    setError(null);
    const res = await fetch("/api/admin/rules", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        taxRateBps: Number(taxRateBps),
        maxDiscountPercent: Number(maxDiscountPercent),
        pharmacistCommissionBps: Number(commissionBps),
        controlledSubstanceDualVerify: dualVerify,
      }),
    });
    if (!res.ok) {
      const err = await res.json();
      setError(err.error || "Failed to update rules");
      return;
    }
    setSavedMsg("Global pharmacy pricing & compliance rules updated.");
    load();
  }

  if (!data || !adminData) {
    return (
      <div className="p-8 text-sm text-slate-500">
        Loading Chief Pharmacist console...
      </div>
    );
  }

  return (
    <DashboardShell
      user={data.user}
      title="Owner / Chief Pharmacist Console"
      subtitle="Network-wide dispensary revenue, global tax/copay rules, DEA audit logs, and DEV_OUTBOX."
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">
            Total Rx Volume
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {data.metrics.totalPrescriptions}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">
            Settled Revenue
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-emerald-900">
            {formatCurrencyCents(data.metrics.totalRevenueCents)}
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-5">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase text-amber-800">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Near-Expiry Lots (≤30d)</span>
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-amber-900">
            {data.metrics.nearExpiryCount}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">
            Low-Stock Alerts
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {data.metrics.lowStockCount}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={saveRules}
          className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 lg:col-span-5"
        >
          <h2 className="text-base font-semibold text-slate-900">
            Global Tax, Copay Cap &amp; Commission Rules
          </h2>
          {savedMsg && (
            <div className="flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-900">
              <CheckCircle2 className="h-4 w-4" />
              <span>{savedMsg}</span>
            </div>
          )}
          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-xs text-red-800">
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-600">
                Tax Rate (bps)
              </label>
              <input
                type="number"
                value={taxRateBps}
                onChange={(e) => setTaxRateBps(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">
                Max Discount (%)
              </label>
              <input
                type="number"
                value={maxDiscountPercent}
                onChange={(e) => setMaxDiscountPercent(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">
                Commission (bps)
              </label>
              <input
                type="number"
                value={commissionBps}
                onChange={(e) => setCommissionBps(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={dualVerify}
              onChange={(e) => setDualVerify(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>Require dual DEA verification for C-II controlled orders</span>
          </label>
          <button
            type="submit"
            className="rounded-lg bg-emerald-900 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Save Global Rules
          </button>
        </form>

        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <h2 className="text-base font-semibold text-slate-900">
            Escrow &amp; Sandbox Billing Ledger
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2">Reference</th>
                  <th className="px-3 py-2">Branch</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2 text-right">Amount</th>
                  <th className="px-3 py-2 text-right">Commission</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {adminData.billingRecords.map((b) => (
                  <tr key={b.id}>
                    <td className="px-3 py-2 font-mono">{b.referenceCode}</td>
                    <td className="px-3 py-2 font-mono">{b.branch.code}</td>
                    <td className="px-3 py-2 font-mono">{b.status}</td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">
                      {formatCurrencyCents(b.amountCents)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">
                      {formatCurrencyCents(b.commissionCents)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-emerald-900" />
            <h2 className="text-base font-semibold text-slate-900">
              DEA / HIPAA-Style Audit Logs
            </h2>
          </div>
          <div className="mt-4 space-y-2 max-h-72 overflow-y-auto">
            {adminData.auditLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
              >
                <div>
                  <span className="font-mono font-semibold text-slate-900">
                    {log.action}
                  </span>
                  <span className="ml-2 text-slate-500">
                    {log.entityType} ({log.actorRole || "SYSTEM"})
                  </span>
                </div>
                <span className="font-mono text-[11px] text-slate-400">
                  {new Date(log.createdAt).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-emerald-900" />
            <h2 className="text-base font-semibold text-slate-900">
              DEV_OUTBOX (Email &amp; Token Dispatch Log)
            </h2>
          </div>
          <div className="mt-4 space-y-2 max-h-72 overflow-y-auto">
            {adminData.devOutbox.map((m) => (
              <div
                key={m.id}
                className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-semibold text-emerald-900">
                    {m.type}
                  </span>
                  <span className="font-mono text-slate-500">{m.toEmail}</span>
                </div>
                <div className="mt-1 font-medium text-slate-800">
                  {m.subject}
                </div>
                {m.tokenPreview && (
                  <div className="mt-1 font-mono text-[11px] text-slate-500 break-all">
                    Token: {m.tokenPreview}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Active Prescriptions Across All Hubs
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2">Rx #</th>
                <th className="px-3 py-2">Branch</th>
                <th className="px-3 py-2">Clinic / Patient</th>
                <th className="px-3 py-2">Stage</th>
                <th className="px-3 py-2 text-right">Total</th>
                <th className="px-3 py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.prescriptions.map((rx) => (
                <tr key={rx.id}>
                  <td className="px-3 py-2.5 font-mono font-semibold">
                    {rx.rxNumber}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-xs">
                    {rx.branch.code}
                  </td>
                  <td className="px-3 py-2.5">{rx.patientClinic.name}</td>
                  <td className="px-3 py-2.5 font-mono text-xs">{rx.stage}</td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                    {formatCurrencyCents(rx.totalCents)}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <Link
                      href={`/prescriptions/${rx.id}`}
                      className="text-xs font-semibold text-emerald-900 hover:underline"
                    >
                      Inspect →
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
