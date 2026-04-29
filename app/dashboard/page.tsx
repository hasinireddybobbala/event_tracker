// app/dashboard/page.tsx
"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  Users,
  Layers,
  TrendingUp,
  RefreshCw,
} from "lucide-react";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";
import type { TrackEvent, ApiResponse } from "@/lib/types";
import {
  computeStats,
  buildTimeSeries,
  topEventBreakdown,
} from "@/lib/analytics";

export default function DashboardPage() {
  const [events, setEvents] = useState<TrackEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/events", { cache: "no-store" });
      const json: ApiResponse<TrackEvent[]> = await res.json();
      if (!json.ok) throw new Error(json.error);
      setEvents(json.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const stats = computeStats(events);
  const series = buildTimeSeries(events);
  const breakdown = topEventBreakdown(events).slice(0, 5);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-7xl px-6 py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Analytics</h1>
            <p className="text-sm text-slate-500 mt-1">
              Event activity from the last 7 days
            </p>
          </div>
          <button
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50 transition"
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            label="Total Events"
            value={stats.totalEvents}
            icon={<Activity className="h-5 w-5" />}
            tone="indigo"
          />
          <StatCard
            label="Active Users"
            value={stats.activeUsers}
            icon={<Users className="h-5 w-5" />}
            tone="emerald"
          />
          <StatCard
            label="Event Types"
            value={stats.uniqueEventTypes}
            icon={<Layers className="h-5 w-5" />}
            tone="amber"
          />
          <StatCard
            label="Last 24 hours"
            value={stats.eventsLast24h}
            icon={<TrendingUp className="h-5 w-5" />}
            tone="rose"
          />
        </div>

        {/* Chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm mb-8">
          <div className="flex items-baseline justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold">Events over time</h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Daily event volume
              </p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={series}
                margin={{ top: 5, right: 10, left: -10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="fillColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e2e8f0"
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  tickFormatter={(d) =>
                    new Date(d).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    })
                  }
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    border: "1px solid #e2e8f0",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  labelFormatter={(d) =>
                    new Date(d as string).toLocaleDateString(undefined, {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                    })
                  }
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fill="url(#fillColor)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Two-column: breakdown + recent activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-1">
            <h2 className="text-lg font-semibold mb-4">Top events</h2>
            <ul className="space-y-3">
              {breakdown.map((row) => {
                const max = breakdown[0]?.count ?? 1;
                const pct = (row.count / max) * 100;
                return (
                  <li key={row.name}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-slate-700">
                        {row.name}
                      </span>
                      <span className="text-slate-500">{row.count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
              {breakdown.length === 0 && (
                <li className="text-sm text-slate-500">No data yet</li>
              )}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-2 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-semibold">Recent activity</h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Latest 10 events collected
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-6 py-3 text-left font-medium">Event</th>
                    <th className="px-6 py-3 text-left font-medium">User</th>
                    <th className="px-6 py-3 text-left font-medium">URL</th>
                    <th className="px-6 py-3 text-left font-medium">When</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {events.slice(0, 10).map((e) => (
                    <tr key={e.id} className="hover:bg-slate-50 transition">
                      <td className="px-6 py-3">
                        <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700 ring-1 ring-indigo-100">
                          {e.eventName}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-slate-600 font-mono text-xs">
                        {e.userId}
                      </td>
                      <td className="px-6 py-3 text-slate-600 truncate max-w-xs">
                        {e.url}
                      </td>
                      <td className="px-6 py-3 text-slate-500">
                        {formatRelative(e.timestamp)}
                      </td>
                    </tr>
                  ))}
                  {events.length === 0 && !loading && (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-6 py-8 text-center text-slate-500"
                      >
                        No events yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

// ---------- helpers below ----------

function StatCard({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  tone: "indigo" | "emerald" | "amber" | "rose";
}) {
  const tones: Record<typeof tone, string> = {
    indigo: "bg-indigo-50 text-indigo-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    rose: "bg-rose-50 text-rose-600",
  };
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-slate-500">{label}</span>
        <span className={`p-2 rounded-lg ${tones[tone]}`}>{icon}</span>
      </div>
      <div className="text-3xl font-semibold tracking-tight">
        {value.toLocaleString()}
      </div>
    </div>
  );
}

function formatRelative(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diffMs / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}
