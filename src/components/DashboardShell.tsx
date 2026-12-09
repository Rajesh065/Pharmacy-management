"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ShieldCheck,
  LayoutDashboard,
  History,
  Building2,
  Bell,
  LifeBuoy,
  User,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

export interface DashboardShellUser {
  id: string;
  name: string;
  email: string;
  role: string;
  branchId?: string | null;
}

export function DashboardShell({
  user,
  title,
  subtitle,
  children,
}: {
  user: DashboardShellUser;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const roleHome = `/dashboard/${user.role.toLowerCase()}`;

  const navItems = [
    { href: roleHome, label: "Workspace", icon: LayoutDashboard },
    { href: "/prescriptions/history", label: "Rx History", icon: History },
    { href: "/saved-clinics", label: "Clinics & Accounts", icon: Building2 },
    { href: "/notifications", label: "Notifications", icon: Bell },
    { href: "/support", label: "Support Center", icon: LifeBuoy },
    { href: "/profile", label: "Profile", icon: User },
    { href: "/settings", label: "Settings", icon: Settings },
  ];

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-screen-2xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Toggle workspace navigation"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-900 text-white">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <span className="font-semibold text-slate-900">VeridianRx</span>
            </Link>
            <span className="hidden rounded bg-emerald-900 px-2 py-0.5 font-mono text-[11px] font-semibold text-white sm:inline-block">
              {user.role}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <div className="text-xs font-semibold text-slate-900">
                {user.name}
              </div>
              <div className="font-mono text-[11px] text-slate-500">
                {user.email}
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-screen-2xl flex-1 gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <aside
          className={`${
            mobileOpen ? "block" : "hidden"
          } w-full shrink-0 lg:block lg:w-60`}
        >
          <nav className="space-y-1 rounded-xl border border-slate-200 bg-white p-3">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-emerald-900 text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
            )}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
