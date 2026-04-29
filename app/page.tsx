// app/page.tsx
import Link from "next/link";
import { ArrowRight, BarChart3 } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center px-6">
      <div className="max-w-md text-center">
        <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200 mb-6">
          <BarChart3 className="h-7 w-7" />
        </div>
        <h1 className="text-4xl font-semibold tracking-tight text-slate-900 mb-3">
          Event Tracker
        </h1>
        <p className="text-slate-500 mb-8">
          A lightweight event collection API and analytics dashboard, prefilled
          with realistic mock data.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow-sm hover:bg-slate-800 transition"
        >
          Open Dashboard
          <ArrowRight className="h-4 w-4" />
        </Link>
        <div className="mt-10 text-xs text-slate-400 font-mono">
          POST /api/track · GET /api/events
        </div>
      </div>
    </main>
  );
}
