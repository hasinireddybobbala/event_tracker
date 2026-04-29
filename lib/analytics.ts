// lib/analytics.ts
import type { TrackEvent, DashboardStats, TimeSeriesPoint } from "./types";

export function computeStats(events: TrackEvent[]): DashboardStats {
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  const userIds = new Set<string>();
  const eventTypes = new Set<string>();
  let last24h = 0;

  for (const e of events) {
    userIds.add(e.userId);
    eventTypes.add(e.eventName);
    if (now - new Date(e.timestamp).getTime() <= dayMs) last24h++;
  }

  return {
    totalEvents: events.length,
    activeUsers: userIds.size,
    uniqueEventTypes: eventTypes.size,
    eventsLast24h: last24h,
  };
}

/** Buckets events into the last 7 days, including empty days. */
export function buildTimeSeries(events: TrackEvent[]): TimeSeriesPoint[] {
  const buckets = new Map<string, number>();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Pre-seed 7 days so the chart never has gaps
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    buckets.set(d.toISOString().slice(0, 10), 0);
  }

  for (const e of events) {
    const key = e.timestamp.slice(0, 10);
    if (buckets.has(key)) {
      buckets.set(key, (buckets.get(key) ?? 0) + 1);
    }
  }

  return Array.from(buckets.entries()).map(([date, count]) => ({
    date,
    count,
  }));
}

export function topEventBreakdown(
  events: TrackEvent[]
): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const e of events) {
    counts.set(e.eventName, (counts.get(e.eventName) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}
