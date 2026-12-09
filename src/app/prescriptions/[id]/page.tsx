"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { DashboardShell, type DashboardShellUser } from "@/components/DashboardShell";
import { formatCurrencyCents } from "@/lib/pricing";
import { RX_STAGES } from "@/lib/workflow";

interface RxDetail {
  id: string;
  rxNumber: string;
  stage: string;
  priority: string;
  prescriberName: string;
  prescriberNpi: string;
  interactionChecked: boolean;
  controlledVerified: boolean;
  subtotalCents: number;
  insuranceCopayCents: number;
  discountCents: number;
  taxCents: number;
  totalCents: number;
  paymentStatus: string;
  promoCode: string | null;
  branch: { code: string; name: string };
  patientClinic: { name: string; insurancePlan: string | null };
  items: Array<{
    id: string;
    quantity: number;
    daysSupply: number;
    sigInstructions: string;
    unitPriceCents: number;
    lineTotalCents: number;
    medication: { ndc: string; name: string; deaSchedule: string };
    batch: { lotNumber: string; expiryDate: string } | null;
  }>;
  stageEvents: Array<{
    id: string;
    fromStage: string | null;
    toStage: string;
    actorRole: string;
    note: string | null;
    createdAt: string;
    actor: { name: string };
  }>;
  verificationLogs: Array<{
    id: string;
    interactionStatus: string;
    deaCheckPassed: boolean;
    notes: string;
    createdAt: string;
    pharmacist: { name: string; licenseNumber: string | null };
  }>;
}

export default function PrescriptionDetailPage() {
  const params = useParams<{ id: string }>();
  const [user, setUser] = useState<DashboardShellUser | null>(null);
  const [rx, setRx] = useState<RxDetail | null>(null);
  const [promoCode, setPromoCode] = useState("COPAY20");
  const [verifyNotes, setVerifyNotes] = useState("Clinical profile & PDMP clear.");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const [meRes, rxRes] = await Promise.all([
      fetch("/api/auth/me"),
      fetch(`/api/prescriptions/${params.id}`),
    ]);
    if (meRes.status === 401 || rxRes.status === 403) {
      window.location.href = "/access-denied";
      return;
    }
    const meJson = await meRes.json();
    const rxJson = await rxRes.json();
    setUser(meJson.user);
    setRx(rxJson.prescription);
  }

  useEffect(() => {
    load();
  }, [params.id]);

  async function advanceStage(toStage: string) {
    setMessage(null);
    setError(null);
    const res = await fetch(`/api/prescriptions/${params.id}/stage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toStage, note: `Advanced to ${toStage}` }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Stage transition blocked");
      return;
    }
    setMessage(`Stage updated to ${toStage}.`);
    load();
  }

  async function logVerification() {
    setMessage(null);
    setError(null);
    const res = await fetch(`/api/prescriptions/${params.id}/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        interactionStatus: "CLEAR",
        deaCheckPassed: true,
        counselingProvided: true,
        notes: verifyNotes,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Verification failed");
      return;
    }
    setMessage("Clinical interaction & DEA verification logged.");
    load();
  }

  async function runSandboxPay(outcome: "SUCCEEDED" | "FAILED" | "CANCELLED") {
    setMessage(null);
    setError(null);
    const res = await fetch(`/api/prescriptions/${params.id}/pay`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        outcome,
        paymentMethod: "SANDBOX_CARD",
        promoCode,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Payment update failed");
      return;
    }
    setMessage(`Sandbox payment recorded: ${outcome}`);
    load();
  }

  if (!user || !rx) {
    return (
      <div className="p-8 text-sm text-slate-500">
        Loading prescription record...
      </div>
    );
  }

  const isStaff = user.role !== "CLIENT";
  const currentIdx = RX_STAGES.indexOf(rx.stage as (typeof RX_STAGES)[number]);
  const nextStage =
    currentIdx >= 0 && currentIdx < 5 ? RX_STAGES[currentIdx + 1] : null;

  return (
    <DashboardShell
      user={user}
      title={`${rx.rxNumber} — ${rx.patientClinic.name}`}
      subtitle={`${rx.branch.name} (${rx.branch.code}) · Prescriber: ${rx.prescriberName} (NPI ${rx.prescriberNpi})`}
    >
      {message && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* Stage Progression */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-base font-semibold text-slate-900">
            Fulfillment Stage Timeline
          </h2>
          {isStaff && nextStage && (
            <button
              type="button"
              onClick={() => advanceStage(nextStage)}
              className="rounded-lg bg-emerald-900 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              Advance to {nextStage}
            </button>
          )}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-6">
          {RX_STAGES.slice(0, 6).map((s, idx) => {
            const active = s === rx.stage;
            const done = currentIdx > idx;
            return (
              <div
                key={s}
                className={`rounded-lg border p-2.5 font-mono text-[11px] ${
                  active
                    ? "border-emerald-800 bg-emerald-900 text-white font-semibold"
                    : done
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border-slate-200 bg-slate-50 text-slate-500"
                }`}
              >
                {s}
              </div>
            );
          })}
        </div>
      </div>

      {/* Medication & Batch Line Items */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Medication, NDC &amp; Batch Line Items
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2">NDC</th>
                <th className="px-3 py-2">Medication</th>
                <th className="px-3 py-2">Lot #</th>
                <th className="px-3 py-2">SIG</th>
                <th className="px-3 py-2 text-right">Qty</th>
                <th className="px-3 py-2 text-right">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rx.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-3 py-2.5 font-mono text-xs">
                    {item.medication.ndc}
                  </td>
                  <td className="px-3 py-2.5 font-medium">
                    {item.medication.name}{" "}
                    {item.medication.deaSchedule !== "NONE" && (
                      <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] text-amber-800">
                        {item.medication.deaSchedule}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-xs">
                    {item.batch?.lotNumber || "Pending Pick"}
                  </td>
                  <td className="px-3 py-2.5 text-xs text-slate-600">
                    {item.sigInstructions}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                    {item.quantity}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                    {formatCurrencyCents(item.lineTotalCents)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pricing & Clinical Verification */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            Copay, Promo Discount &amp; Sandbox Checkout
          </h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Subtotal</span>
              <span className="font-mono tabular-nums">
                {formatCurrencyCents(rx.subtotalCents)}
              </span>
            </div>
            <div className="flex justify-between text-emerald-800">
              <span>Insurance Coverage</span>
              <span className="font-mono tabular-nums">
                -{formatCurrencyCents(rx.insuranceCopayCents)}
              </span>
            </div>
            <div className="flex justify-between text-emerald-800">
              <span>Promo Discount ({rx.promoCode || "None"})</span>
              <span className="font-mono tabular-nums">
                -{formatCurrencyCents(rx.discountCents)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Tax</span>
              <span className="font-mono tabular-nums">
                {formatCurrencyCents(rx.taxCents)}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 font-semibold text-slate-900">
              <span>Total Due ({rx.paymentStatus})</span>
              <span className="font-mono tabular-nums">
                {formatCurrencyCents(rx.totalCents)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <input
              type="text"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              placeholder="Promo code (COPAY20)"
              className="rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-xs"
            />
            <button
              type="button"
              onClick={() => runSandboxPay("SUCCEEDED")}
              className="rounded-lg bg-emerald-900 px-3 py-1.5 text-xs font-semibold text-white"
            >
              Pay (Succeeded)
            </button>
            <button
              type="button"
              onClick={() => runSandboxPay("FAILED")}
              className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900"
            >
              Simulate Failed
            </button>
            <button
              type="button"
              onClick={() => runSandboxPay("CANCELLED")}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            Clinical Verification &amp; Interaction Notes
          </h2>
          <div className="text-xs text-slate-600">
            Interaction Checked:{" "}
            <strong className="font-mono">
              {rx.interactionChecked ? "YES" : "NO"}
            </strong>{" "}
            · DEA Verified:{" "}
            <strong className="font-mono">
              {rx.controlledVerified ? "YES" : "NO"}
            </strong>
          </div>
          {isStaff && (
            <div className="space-y-2">
              <textarea
                rows={2}
                value={verifyNotes}
                onChange={(e) => setVerifyNotes(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={logVerification}
                className="rounded-lg bg-emerald-900 px-3 py-1.5 text-xs font-semibold text-white"
              >
                Log Clinical &amp; DEA Verification
              </button>
            </div>
          )}
          <div className="space-y-2">
            {rx.verificationLogs.map((v) => (
              <div
                key={v.id}
                className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700"
              >
                <div className="font-mono font-semibold text-emerald-900">
                  {v.interactionStatus} · {v.pharmacist.name}
                </div>
                <p className="mt-1">{v.notes}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
