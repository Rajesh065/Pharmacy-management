import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getCurrentSessionUser } from "@/lib/auth";
import { ShieldCheck, Award, Microscope, Users } from "lucide-react";

export default async function AboutPage() {
  const session = await getCurrentSessionUser();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar user={session?.user ?? null} />
      <main className="flex-1 mx-auto w-full max-w-screen-2xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-4">
          <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-900 border border-emerald-200">
            About VeridianRx
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Clinical Rigor Meets Modern Apothecary Operations
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            VeridianRx was architected by clinical pharmacists and healthcare
            systems engineers to eliminate manual handoff errors between
            e-Prescribing intake, insurance adjudication, compounding benches,
            and patient counseling.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: ShieldCheck,
              title: "DEA & EPCS Aligned",
              text: "Every Schedule II–IV dispense enforces dual verification and immutable actor audit trails.",
            },
            {
              icon: Microscope,
              title: "Cold-Chain & Lot Precision",
              text: "NDC-indexed batch ledgers surface 30-day expiry warnings and low-stock thresholds automatically.",
            },
            {
              icon: Users,
              title: "5-Role Scoped Access",
              text: "Strict branch and clinic isolation across Chief Pharmacists, Ops Admins, Branch Managers, PharmDs, and Clinics.",
            },
            {
              icon: Award,
              title: "Transparent Copay Math",
              text: "Server-verified pricing engines compute insurance coverage, promo caps, tax, and commissions in integer cents.",
            },
          ].map((card) => (
            <div
              key={card.title}
              className="rounded-xl border border-slate-200 bg-white p-6"
            >
              <card.icon className="h-6 w-6 text-emerald-900" />
              <h2 className="mt-4 text-base font-semibold text-slate-900">
                {card.title}
              </h2>
              <p className="mt-2 text-sm text-slate-600">{card.text}</p>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
