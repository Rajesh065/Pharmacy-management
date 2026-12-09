import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VeridianRx | Clinical Pharmacy, Dispensing & Inventory Control",
  description:
    "Enterprise clinical pharmacy management, prescription verification pipeline, batch/lot expiry ledger, and institutional copay quote platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
