import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Crystal People (Lite) — Monthly Performance Check-ins",
  description:
    "Crystal Group internal tool for monthly performance check-ins, Supabase persistence, and AI-assisted coaching.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-slate-50 text-slate-900 font-sans selection:bg-sky-100 selection:text-sky-900">
        {children}
      </body>
    </html>
  );
}
