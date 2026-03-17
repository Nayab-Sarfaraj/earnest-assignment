import type { ReactNode } from "react";
import "./globals.css";
import { ToasterProvider } from "@/components/ui/ToasterProvider";

export const metadata = {
  title: "Task Management System",
  description: "Production-grade task management system"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <ToasterProvider />
        {children}
      </body>
    </html>
  );
}

