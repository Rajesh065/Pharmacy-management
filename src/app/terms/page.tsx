import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getCurrentSessionUser } from "@/lib/auth";

export default async function TermsPage() {
  const session = await getCurrentSessionUser();
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar user={session?.user ?? null} />
      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Terms &amp; Conditions
        </h1>
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 text-sm leading-relaxed text-slate-600">
          <p>
            By accessing VeridianRx, you agree to operate within your assigned
            role permissions and branch scope. Unauthorized attempts to access
            other clinics, branches, or administrative configurations are logged
            to the security audit trail.
          </p>
          <p>
            All payment actions in this build run in sandbox mode
            (SUCCEEDED, FAILED, CANCELLED) and do not process real currency.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
