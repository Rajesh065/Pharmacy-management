import Link from "next/link";
import {
  ShieldCheck,
  Activity,
  PackageCheck,
  FileSpreadsheet,
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getCurrentSessionUser } from "@/lib/auth";

export default async function HomePage() {
  const session = await getCurrentSessionUser();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar user={session?.user ?? null} />

      <main className="flex-1">
        {/* Hero Section — Full-width responsive clinical apothecary aesthetic */}
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto grid max-w-screen-2xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-16">
            <div className="space-y-6 lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-900">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Clinical Pharmacy &amp; Apothecary Operations</span>
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                Precision Prescription Fulfillment, Verification &amp; Lot Control.
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                VeridianRx unifies e-Prescribing intake, pharmacist clinical
                verification, DEA controlled-substance guardrails, cold-chain
                batch/expiry ledgers, and server-verified copay quotes across
                every dispensary branch.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
                >
                  <span>Launch Role Demo</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/modules"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <span>Explore Modules</span>
                </Link>
                <Link
                  href="/coverage"
                  className="inline-flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-emerald-900 hover:bg-emerald-50"
                >
                  <span>Branch &amp; Formulary Coverage</span>
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-slate-200 pt-6">
                <div>
                  <div className="font-mono text-2xl font-bold tabular-nums text-slate-900">
                    99.94%
                  </div>
                  <div className="text-xs text-slate-500">
                    Clinical Verification Accuracy
                  </div>
                </div>
                <div>
                  <div className="font-mono text-2xl font-bold tabular-nums text-emerald-900">
                    &lt; 14m
                  </div>
                  <div className="text-xs text-slate-500">
                    Median STAT Turnaround
                  </div>
                </div>
                <div>
                  <div className="font-mono text-2xl font-bold tabular-nums text-amber-700">
                    30-Day
                  </div>
                  <div className="text-xs text-slate-500">
                    Proactive Lot Expiry Watch
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm">
                <img
                  src="/images/dispensary-hero.jpg"
                  alt="VeridianRx Clinical Apothecary & Compounding Dispensary"
                  className="h-72 w-full object-cover sm:h-96 lg:h-[430px]"
                />
                <div className="grid grid-cols-2 divide-x divide-slate-200 border-t border-slate-200 bg-white px-4 py-3 text-xs sm:grid-cols-4">
                  <div className="px-2">
                    <span className="block text-slate-400">HUB-01</span>
                    <span className="font-mono font-semibold text-slate-800">
                      VRX-BOS-01
                    </span>
                  </div>
                  <div className="px-2">
                    <span className="block text-slate-400">HUB-02</span>
                    <span className="font-mono font-semibold text-slate-800">
                      VRX-NYC-02
                    </span>
                  </div>
                  <div className="px-2">
                    <span className="block text-slate-400">HUB-03</span>
                    <span className="font-mono font-semibold text-slate-800">
                      VRX-SFO-03
                    </span>
                  </div>
                  <div className="px-2">
                    <span className="block text-slate-400">COMPLIANCE</span>
                    <span className="font-mono font-semibold text-emerald-800">
                      DEA / HIPAA
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Live Operational Pillars */}
        <section className="mx-auto max-w-screen-2xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Built for Every Stage of Clinical Dispensing
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Server-enforced workflow guardrails from e-Rx intake to patient
                counseling and courier release.
              </p>
            </div>
            <Link
              href="/modules"
              className="text-sm font-semibold text-emerald-900 hover:underline"
            >
              View full module architecture →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-900">
                <Activity className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                6-Stage Dispensing Pipeline
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Enforced transitions from intake and insurance adjudication to
                compounding, pharmacist sign-off, pickup, and dispense.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-800">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                DEA &amp; Interaction Guardrails
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Blocks release until clinical drug-interaction checks and
                Schedule II–IV dual verification are logged by a PharmD.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-900">
                <PackageCheck className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                NDC Batch/Lot &amp; Expiry Ledger
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Track lot numbers, cold-chain flags, reorder thresholds, and
                30-day near-expiry alerts across regional hubs.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-900">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                Copay &amp; Institutional Quotes
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Server-calculated subtotals, insurance coverage, promo caps,
                tax, and pharmacist commissions with sandbox checkout.
              </p>
            </div>
          </div>
        </section>

        {/* 5-Role Workspace Overview */}
        <section className="border-y border-slate-200 bg-white">
          <div className="mx-auto max-w-screen-2xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="mb-8">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Five Scoped Workspaces, Zero Privilege Leakage
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Sign in with any of the five demo personas on the login page to
                inspect role-scoped UI and API enforcement.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
              {[
                {
                  role: "OWNER",
                  title: "Chief Pharmacist",
                  desc: "Global revenue, tax/copay rules, commission bps, DEA audit logs, and DEV_OUTBOX.",
                },
                {
                  role: "ADMIN",
                  title: "Compliance & Ops",
                  desc: "Branch & formulary moderation, staff provisioning, and escalated ticket resolution.",
                },
                {
                  role: "MANAGER",
                  title: "Branch Manager",
                  desc: "Regional SLA velocity, branch inventory thresholds, and controlled approvals.",
                },
                {
                  role: "PHARMACIST",
                  title: "Licensed PharmD",
                  desc: "Assigned Rx queue, interaction verification, counseling logs, and quote builder.",
                },
                {
                  role: "CLIENT",
                  title: "Patient / Clinic",
                  desc: "Active Rx milestones, shared copay quotes, sandbox payment, and refill requests.",
                },
              ].map((item) => (
                <div
                  key={item.role}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-5"
                >
                  <div>
                    <span className="inline-block rounded bg-emerald-900 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                      {item.role}
                    </span>
                    <h3 className="mt-3 text-base font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {item.desc}
                    </p>
                  </div>
                  <Link
                    href="/login"
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-900 hover:underline"
                  >
                    <span>Quick-fill {item.role}</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-screen-2xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-emerald-950 px-6 py-10 text-white sm:px-10 lg:flex-row lg:items-center">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                <Building2 className="h-4 w-4" />
                <span>Ready for Clinical &amp; Institutional Evaluation</span>
              </div>
              <h2 className="text-2xl font-bold">
                Inspect Live Prescriptions, Batch Lots &amp; Audit Trails
              </h2>
              <p className="max-w-2xl text-sm text-emerald-100/80">
                All five roles are pre-seeded with realistic NDC medications,
                near-expiry alerts, and copay quotes.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-emerald-950 hover:bg-emerald-50"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Sign In to Demo</span>
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 rounded-lg border border-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900"
              >
                <Clock className="h-4 w-4" />
                <span>View Sandbox Plans</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
