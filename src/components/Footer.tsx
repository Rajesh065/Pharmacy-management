import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-screen-2xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-900 text-white">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <span className="text-base font-semibold text-slate-900">
                VeridianRx
              </span>
            </div>
            <p className="text-sm text-slate-600">
              Clinical pharmacy dispensing, DEA controlled-substance guardrails,
              and batch/lot inventory control for modern apothecaries and
              partner clinics.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/modules" className="hover:text-emerald-900">
                  Pharmacy Modules
                </Link>
              </li>
              <li>
                <Link href="/coverage" className="hover:text-emerald-900">
                  Branches & Formulary
                </Link>
              </li>
              <li>
                <Link href="/integrations" className="hover:text-emerald-900">
                  EHR & e-Prescribing
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-emerald-900">
                  Sandbox & Plans
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Operations
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/about" className="hover:text-emerald-900">
                  About VeridianRx
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-emerald-900">
                  Clinical & Compliance FAQ
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-emerald-900">
                  Contact Dispensary Ops
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-emerald-900">
                  Staff & Clinic Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Compliance & Legal
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/privacy" className="hover:text-emerald-900">
                  Privacy Policy (HIPAA-Aligned)
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-emerald-900">
                  Terms & Conditions
                </Link>
              </li>
              <li className="pt-1 font-mono text-xs text-slate-500">
                DEA EPCS / NCPDP SCRIPT Ready
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© 2026 VeridianRx Clinical Pharmacy Operations. Demo platform.</p>
          <p className="font-mono">
            All clinical data & payments run in isolated sandbox mode.
          </p>
        </div>
      </div>
    </footer>
  );
}
