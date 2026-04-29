// lib/types.ts

/**
 * Metadata is intentionally open-ended — different events carry different
 * contextual data (e.g., button_id for clicks, product_id for purchases).
 */
export interface EventMetadata {
  [key: string]: string | number | boolean | null | undefined;
  device?: "desktop" | "mobile" | "tablet";
  browser?: string;
  referrer?: string;
  sessionId?: string;
}

export interface TrackEvent {
  id: string;
  eventName: string;
  userId: string;
  timestamp: string; // ISO 8601
  url: string;
  metadata: EventMetadata;
}

/** Payload accepted by POST /api/track — server assigns id + timestamp if missing. */
export interface TrackEventPayload {
  eventName: string;
  userId: string;
  timestamp?: string;
  url: string;
  metadata?: EventMetadata;
}

export interface ApiSuccess<T> {
  ok: true;
  data: T;
}

export interface ApiError {
  ok: false;
  error: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

/** Aggregations the dashboard consumes. */
export interface DashboardStats {
  totalEvents: number;
  activeUsers: number;
  uniqueEventTypes: number;
  eventsLast24h: number;
}

export interface TimeSeriesPoint {
  date: string; // YYYY-MM-DD
  count: number;
}
