import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getCurrentSessionUser } from "@/lib/auth";

const FAQS = [
  {
    q: "How does VeridianRx enforce controlled-substance safety?",
    a: "Prescriptions containing DEA Schedule II–V medications cannot transition to READY_FOR_PICKUP or DISPENSED until a licensed pharmacist logs both a drug-interaction check and DEA verification.",
  },
  {
    q: "How are copays, discounts, and taxes calculated?",
    a: "All pricing is computed server-side in integer cents using GlobalRuleConfig (taxRateBps, maxDiscountPercent, pharmacistCommissionBps) and active PromoCopayRule records.",
  },
  {
    q: "Can a public user register as an Admin or Pharmacist?",
    a: "No. Public sign-up always assigns the CLIENT role. Elevated roles (OWNER, ADMIN, MANAGER, PHARMACIST) are provisioned by authorized administrators.",
  },
  {
    q: "How do email verification and password resets work in local development?",
    a: "If SMTP_HOST is configured, VeridianRx dispatches via SMTP; otherwise, tokens and messages are persisted to the DEV_OUTBOX table for inspection by Owners/Admins.",
  },
];

export default async function FaqPage() {
  const session = await getCurrentSessionUser();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar user={session?.user ?? null} />
      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Clinical &amp; Platform FAQ
        </h1>
        <div className="mt-8 space-y-4">
          {FAQS.map((item) => (
            <div
              key={item.q}
              className="rounded-xl border border-slate-200 bg-white p-6"
            >
              <h2 className="text-base font-semibold text-slate-900">
                {item.q}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
