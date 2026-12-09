import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getCurrentSessionUser } from "@/lib/auth";

export default async function PrivacyPage() {
  const session = await getCurrentSessionUser();
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar user={session?.user ?? null} />
      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Privacy Policy (HIPAA-Aligned Sandbox Notice)
        </h1>
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 text-sm leading-relaxed text-slate-600">
          <p>
            VeridianRx enforces strict role-based access control (RBAC),
            branch scoping, and patient-clinic ownership checks across all API
            endpoints and UI views.
          </p>
          <p>
            Authentication uses scrypt password hashing with per-user salts,
            HTTP-only JWT session cookies backed by revocable database session
            records, and comprehensive audit logging.
          </p>
          <p>
            This environment operates with synthetic demo data and should not be
            used to store live Protected Health Information (PHI) without
            dedicated production infrastructure and BAA execution.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
