import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getCurrentSessionUser } from "@/lib/auth";
import { Cable, Database, Lock, Truck } from "lucide-react";

const INTEGRATIONS = [
  {
    icon: Cable,
    name: "NCPDP SCRIPT e-Prescribing",
    category: "EHR Intake",
    desc: "Ingest NewRx, RefillRequest, and RxChange messages with prescriber NPI validation.",
  },
  {
    icon: Database,
    name: "HL7 FHIR MedicationRequest",
    category: "Hospital EHR",
    desc: "Bi-directional sync with Epic, Cerner, and outpatient clinic portals.",
  },
  {
    icon: Truck,
    name: "McKesson & Cardinal EDI 850/856",
    category: "Supplier Chain",
    desc: "Automated lot number, NDC, and expiry ingestion upon wholesaler ASN receipt.",
  },
  {
    icon: Lock,
    name: "PDMP & DEA CSOS Guardrails",
    category: "Compliance",
    desc: "Controlled-substance verification checkpoints before pharmacist release.",
  },
];

export default async function IntegrationsPage() {
  const session = await getCurrentSessionUser();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar user={session?.user ?? null} />
      <main className="flex-1 mx-auto w-full max-w-screen-2xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-2">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-900">
            Interoperability
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            EHR, e-Prescribing &amp; Supplier Integrations
          </h1>
          <p className="text-sm text-slate-600">
            Designed to connect clinical dispensers with upstream prescribers,
            wholesalers, and payer adjudication rails.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {INTEGRATIONS.map((item) => (
            <div
              key={item.name}
              className="rounded-xl border border-slate-200 bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-900">
                  <item.icon className="h-5 w-5" />
                </span>
                <span className="font-mono text-xs font-medium text-slate-500">
                  {item.category}
                </span>
              </div>
              <h2 className="mt-4 text-lg font-semibold text-slate-900">
                {item.name}
              </h2>
              <p className="mt-2 text-sm text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
