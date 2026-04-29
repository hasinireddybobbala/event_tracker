// lib/store.ts
import type { TrackEvent, EventMetadata } from "./types";

const EVENT_NAMES = [
  "page_view",
  "button_click",
  "form_submit",
  "signup",
  "login",
  "purchase",
  "add_to_cart",
  "video_play",
  "search",
  "share",
] as const;

const URLS = [
  "/",
  "/pricing",
  "/dashboard",
  "/products",
  "/products/widget-pro",
  "/blog/launch-announcement",
  "/about",
  "/contact",
  "/checkout",
];

const DEVICES: NonNullable<EventMetadata["device"]>[] = [
  "desktop",
  "mobile",
  "tablet",
];
const BROWSERS = ["Chrome", "Safari", "Firefox", "Edge"];
const REFERRERS = [
  "google.com",
  "twitter.com",
  "direct",
  "github.com",
  "producthunt.com",
];

function randomChoice<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomId(): string {
  return Math.random().toString(36).slice(2, 11);
}

/**
 * Generates `count` events distributed across the last 7 days.
 * Distribution is weighted toward more recent days so the chart looks alive.
 */
function generateMockEvents(count = 75): TrackEvent[] {
  const events: TrackEvent[] = [];
  const now = Date.now();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

  // Pool of ~15 users so we get realistic repeat-visitor behavior
  const userIds = Array.from({ length: 15 }, (_, i) => `user_${1000 + i}`);

  for (let i = 0; i < count; i++) {
    // Bias toward recent: raise a uniform random to a power < 1 so values
    // skew higher (closer to 1), placing more events near `now`.
    const recencyBias = Math.pow(Math.random(), 0.6);
    const offsetMs = recencyBias * sevenDaysMs;
    const timestamp = new Date(now - offsetMs).toISOString();

    const eventName = randomChoice(EVENT_NAMES);
    const metadata: EventMetadata = {
      device: randomChoice(DEVICES),
      browser: randomChoice(BROWSERS),
      referrer: randomChoice(REFERRERS),
      sessionId: `sess_${randomId()}`,
    };

    // Add event-specific metadata for realism
    if (eventName === "purchase") {
      metadata.amount = Math.floor(Math.random() * 200) + 20;
      metadata.currency = "USD";
    } else if (eventName === "search") {
      metadata.query = randomChoice([
        "analytics",
        "pricing",
        "docs",
        "api keys",
      ]);
    } else if (eventName === "button_click") {
      metadata.buttonId = randomChoice([
        "cta-hero",
        "nav-signup",
        "footer-contact",
      ]);
    }

    events.push({
      id: randomId(),
      eventName,
      userId: randomChoice(userIds),
      timestamp,
      url: randomChoice(URLS),
      metadata,
    });
  }

  // Newest first
  return events.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}

/**
 * Module-level singleton. We attach to globalThis to survive Next.js
 * dev-mode hot reloads — otherwise every file edit wipes the store.
 */
declare global {
  // eslint-disable-next-line no-var
  var __eventStore: TrackEvent[] | undefined;
}

function getStore(): TrackEvent[] {
  if (!globalThis.__eventStore) {
    globalThis.__eventStore = generateMockEvents(75);
  }
  return globalThis.__eventStore;
}

export const eventStore = {
  getAll(): TrackEvent[] {
    return getStore();
  },
  add(event: TrackEvent): void {
    const store = getStore();
    store.unshift(event); // newest first
  },
  reset(count = 75): void {
    globalThis.__eventStore = generateMockEvents(count);
  },
};
