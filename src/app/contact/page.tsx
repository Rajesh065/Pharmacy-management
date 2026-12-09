"use client";

import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Mail, MapPin, Phone, CheckCircle2 } from "lucide-react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-screen-2xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-900">
              Dispensary Operations Desk
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Contact VeridianRx
            </h1>
            <p className="text-sm text-slate-600">
              Reach our clinical onboarding, compliance, or partner-clinic
              integrations team.
            </p>
            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-700">
              <p className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-emerald-800" />
                <span>420 Boylston Street, Suite 210, Boston, MA 02116</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-emerald-800" />
                <span className="font-mono">(617) 555-0142</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-emerald-800" />
                <span className="font-mono">ops@veridianrx.local</span>
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
              {submitted ? (
                <div className="flex items-start gap-3 rounded-lg bg-emerald-50 p-4 text-emerald-900">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                  <div>
                    <p className="font-semibold">Inquiry recorded</p>
                    <p className="mt-1 text-sm">
                      Thank you. For live portal support tickets, sign in and
                      visit the Support Center.
                    </p>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSubmitted(true);
                  }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold uppercase text-slate-600">
                        Full Name
                      </label>
                      <input
                        required
                        type="text"
                        placeholder="Dr. Sarah Chen"
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-800 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase text-slate-600">
                        Work Email
                      </label>
                      <input
                        required
                        type="email"
                        placeholder="clinic@example.org"
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-800 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600">
                      Topic
                    </label>
                    <select className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-800 focus:outline-none">
                      <option>Partner Clinic Onboarding</option>
                      <option>EHR / e-Rx Integration</option>
                      <option>DEA / Compliance Audit</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600">
                      Message
                    </label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Describe your pharmacy branch or clinic volume..."
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-800 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-lg bg-emerald-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                  >
                    Send Inquiry
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
