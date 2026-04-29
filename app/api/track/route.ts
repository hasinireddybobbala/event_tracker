// app/api/track/route.ts
import { NextRequest, NextResponse } from "next/server";
import { eventStore } from "@/lib/store";
import type {
  TrackEvent,
  TrackEventPayload,
  ApiResponse,
} from "@/lib/types";

function isValidPayload(body: unknown): body is TrackEventPayload {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  return (
    typeof b.eventName === "string" &&
    b.eventName.length > 0 &&
    typeof b.userId === "string" &&
    b.userId.length > 0 &&
    typeof b.url === "string"
  );
}

export async function POST(
  req: NextRequest
): Promise<NextResponse<ApiResponse<TrackEvent>>> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON" },
      { status: 400 }
    );
  }

  if (!isValidPayload(body)) {
    return NextResponse.json(
      {
        ok: false,
        error: "Missing required fields: eventName, userId, url",
      },
      { status: 400 }
    );
  }

  const event: TrackEvent = {
    id: Math.random().toString(36).slice(2, 11),
    eventName: body.eventName,
    userId: body.userId,
    timestamp: body.timestamp ?? new Date().toISOString(),
    url: body.url,
    metadata: body.metadata ?? {},
  };

  eventStore.add(event);

  return NextResponse.json({ ok: true, data: event }, { status: 201 });
}
