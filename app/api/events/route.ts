// app/api/events/route.ts
import { NextRequest, NextResponse } from "next/server";
import { eventStore } from "@/lib/store";
import type { TrackEvent, ApiResponse } from "@/lib/types";

export async function GET(
  req: NextRequest
): Promise<NextResponse<ApiResponse<TrackEvent[]>>> {
  const limitParam = req.nextUrl.searchParams.get("limit");
  const limit = limitParam ? Number(limitParam) : undefined;

  const events = eventStore.getAll();
  const data = limit && !Number.isNaN(limit) ? events.slice(0, limit) : events;

  return NextResponse.json({ ok: true, data });
}
