import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getCurrentSessionUser } from "@/lib/auth";
import {
  ClipboardCheck,
  Kanban,
  Boxes,
  ShieldAlert,
  Calculator,
  ArrowRight,
} from "lucide-react";

const MODULES = [
  {
    icon: ClipboardCheck,
    title: "Prescription Intake & Clinical Verification",
    code: "MOD-01",
    desc: "Structured e-Rx intake with prescriber NPI validation, SIG instructions, days-supply checks, and PharmD sign-off logs.",
  },
  {
    icon: Kanban,
    title: "Dispensing Pipeline & Kanban",
    code: "MOD-02",
    desc: "Six-stage state machine (Received -> Insurance Check -> Compounding -> Pharmacist Verify -> Ready -> Dispensed) with transition guards.",
  },
  {
    icon: Boxes,
    title: "Batch/Lot & Expiry Inventory Ledger",
    code: "MOD-03",
    desc: "Real-time NDC lot quantities, supplier provenance, cold-chain refrigeration flags, and 30-day expiry alerts.",
  },
  {
    icon: ShieldAlert,
    title: "Drug Interaction & Controlled-Substance Guardrails",
    code: "MOD-04",
    desc: "Prevents prescription release when severe contraindications are flagged or DEA Schedule II–IV verification is incomplete.",
  },
  {
    icon: Calculator,
    title: "Copay & Institutional Quote Builder",
    code: "MOD-05",
    desc: "Server-verified pricing for clinic restock and patient copays with promo code caps, tax bps, and sandbox checkout.",
  },
];

export default async function ModulesPage() {
  const session = await getCurrentSessionUser();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar user={session?.user ?? null} />
      <main className="flex-1 mx-auto w-full max-w-screen-2xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-8 sm:flex-row sm:items-end">
          <div className="max-w-2xl space-y-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-900">
              Platform Architecture
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Pharmacy Modules &amp; Clinical Solutions
            </h1>
            <p className="text-sm text-slate-600">
              Every module is backed by relational SQLite persistence, Zod
              input schemas, and role-scoped APIs.
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            <span>Test Live Modules</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m) => (
            <div
              key={m.code}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-900">
                    <m.icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs font-semibold text-slate-400">
                    {m.code}
                  </span>
                </div>
                <h2 className="mt-4 text-lg font-semibold text-slate-900">
                  {m.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {m.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
