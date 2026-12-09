"use client";

import { useEffect, useState } from "react";
import { DashboardShell, type DashboardShellUser } from "@/components/DashboardShell";

export default function SettingsPage() {
  const [user, setUser] = useState<DashboardShellUser | null>(null);
  const [digest, setDigest] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me").then(async (res) => {
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      setUser((await res.json()).user);
    });
  }, []);

  if (!user) return <div className="p-8 text-sm text-slate-500">Loading...</div>;

  return (
    <DashboardShell user={user} title="Account Settings" subtitle="Session security and notification preferences.">
      <div className="max-w-xl rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <div className="text-sm font-semibold text-slate-900">Clinical Expiry &amp; Rx Alerts</div>
            <div className="text-xs text-slate-500">Receive portal notifications for stage transitions.</div>
          </div>
          <input type="checkbox" checked={digest} onChange={(e) => setDigest(e.target.checked)} />
        </div>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-slate-900">SMS Pickup Ready Alerts</div>
            <div className="text-xs text-slate-500">Notify clinic desk when orders reach READY_FOR_PICKUP.</div>
          </div>
          <input type="checkbox" checked={smsAlerts} onChange={(e) => setSmsAlerts(e.target.checked)} />
        </div>
      </div>
    </DashboardShell>
  );
}
