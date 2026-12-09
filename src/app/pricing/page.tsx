import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getCurrentSessionUser } from "@/lib/auth";
import { Check } from "lucide-react";

const PLANS = [
  {
    name: "Clinic Sandbox",
    price: "$0",
    cadence: "Evaluation",
    desc: "Full 5-role demo environment with SQLite persistence and DEV_OUTBOX.",
    features: [
      "Up to 3 regional pharmacy hubs",
      "6-stage prescription workflow",
      "Sandbox copay & quote checkout",
      "20+ automated security & unit tests",
    ],
    cta: "Launch Demo",
    href: "/login",
  },
  {
    name: "Apothecary Pro",
    price: "$490",
    cadence: "/ branch / mo",
    desc: "For independent clinical pharmacies and compounding labs.",
    features: [
      "Unlimited e-Rx intake & verification",
      "DEA Schedule II–IV dual-verify logs",
      "30-day lot expiry & threshold alerts",
      "SMTP + webhook integration hooks",
    ],
    cta: "Request Onboarding",
    href: "/contact",
    featured: true,
  },
  {
    name: "Enterprise Health Network",
    price: "Custom",
    cadence: "Multi-State",
    desc: "For hospital outpatient networks and multi-hub specialty pharmacies.",
    features: [
      "Dedicated compliance & SLA reporting",
      "Custom HL7 / FHIR & NCPDP SCRIPT",
      "Multi-branch institutional quote rules",
      "24/7 clinical ops support",
    ],
    cta: "Contact Ops",
    href: "/contact",
  },
];

export default async function PricingPage() {
  const session = await getCurrentSessionUser();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar user={session?.user ?? null} />
      <main className="flex-1 mx-auto w-full max-w-screen-2xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-2">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-900">
            Pricing &amp; Sandbox Plans
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Transparent Licensing for Dispensaries &amp; Clinics
          </h1>
          <p className="text-sm text-slate-600">
            Evaluate every workflow in our local sandbox before deploying to
            clinical production.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`flex flex-col justify-between rounded-xl border p-7 ${
                plan.featured
                  ? "border-emerald-800 bg-white ring-1 ring-emerald-800"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  {plan.name}
                </h2>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="font-mono text-3xl font-bold tabular-nums text-slate-900">
                    {plan.price}
                  </span>
                  <span className="text-xs text-slate-500">{plan.cadence}</span>
                </div>
                <p className="mt-3 text-sm text-slate-600">{plan.desc}</p>
                <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-800" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href={plan.href}
                className={`mt-8 block rounded-lg px-4 py-2.5 text-center text-sm font-semibold ${
                  plan.featured
                    ? "bg-emerald-900 text-white hover:bg-emerald-800"
                    : "border border-slate-300 text-slate-700 hover:bg-slate-50"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
