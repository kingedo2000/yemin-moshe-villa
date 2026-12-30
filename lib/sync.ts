import { parseIcal, IcalError, type CalendarEvent } from "./ical";
import { findOverlaps, type OccupiedRange } from "./availability";

export type FeedKind = "airbnb" | "vrbo" | "booking" | "extra";

export type FeedConfig = {
  id: string;
  name: string;
  kind: FeedKind;
  url: string | null;
  required: boolean;
};

export type FeedStatus = {
  id: string;
  name: string;
  kind: FeedKind;
  required: boolean;
  configured: boolean;
  ok: boolean;
  eventCount: number;
  lastSuccessAt: string | null;
  lastAttemptAt: string | null;
  lastError: string | null;
};

export type SyncSnapshot = {
  healthy: boolean;
  failClosedReason: string | null;
  feeds: FeedStatus[];
  events: Array<CalendarEvent & { feedId: string }>;
  refreshedAt: string;
};

export type FetchLike = (
  url: string,
  init?: { headers?: Record<string, string>; signal?: AbortSignal },
) => Promise<{ ok: boolean; status: number; text: () => Promise<string> }>;

const FETCH_TIMEOUT_MS = 12_000;

export function requiredFeedsConfigured(feeds: FeedConfig[]): boolean {
  return feeds.filter((feed) => feed.required).every((feed) => Boolean(feed.url));
}

export async function fetchAndParseFeed(
  feed: FeedConfig,
  fetcher: FetchLike = fetch as unknown as FetchLike,
): Promise<{ events: CalendarEvent[]; error: string | null }> {
  if (!feed.url) {
    return {
      events: [],
      error: feed.required
        ? `${feed.name} feed URL is not configured.`
        : null,
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetcher(feed.url, {
      headers: { Accept: "text/calendar, text/plain, */*" },
      signal: controller.signal,
    });
    if (!response.ok) {
      return {
        events: [],
        error: `${feed.name} feed returned HTTP ${response.status}.`,
      };
    }
    const body = await response.text();
    const parsed = parseIcal(body);
    return { events: parsed.events, error: null };
  } catch (error) {
    if (error instanceof IcalError) {
      return { events: [], error: `${feed.name}: ${error.message}` };
    }
    const message =
      error instanceof Error ? error.message : "Unknown calendar fetch error.";
    return { events: [], error: `${feed.name} feed could not be reached: ${message}` };
  } finally {
    clearTimeout(timer);
  }
}

export async function refreshCalendars(
  feeds: FeedConfig[],
  previous: FeedStatus[] = [],
  fetcher?: FetchLike,
  now = new Date(),
): Promise<SyncSnapshot> {
  const attemptedAt = now.toISOString();
  const previousById = new Map(previous.map((feed) => [feed.id, feed]));
  const statuses: FeedStatus[] = [];
  const events: Array<CalendarEvent & { feedId: string }> = [];

  for (const feed of feeds) {
    const prior = previousById.get(feed.id);
    if (!feed.url) {
      statuses.push({
        id: feed.id,
        name: feed.name,
        kind: feed.kind,
        required: feed.required,
        configured: false,
        ok: !feed.required,
        eventCount: 0,
        lastSuccessAt: prior?.lastSuccessAt ?? null,
        lastAttemptAt: attemptedAt,
        lastError: feed.required
          ? `${feed.name} feed URL is not configured.`
          : null,
      });
      continue;
    }

    const result = await fetchAndParseFeed(feed, fetcher);
    if (result.error) {
      statuses.push({
        id: feed.id,
        name: feed.name,
        kind: feed.kind,
        required: feed.required,
        configured: true,
        ok: false,
        eventCount: prior?.eventCount ?? 0,
        lastSuccessAt: prior?.lastSuccessAt ?? null,
        lastAttemptAt: attemptedAt,
        lastError: result.error,
      });
      continue;
    }

    statuses.push({
      id: feed.id,
      name: feed.name,
      kind: feed.kind,
      required: feed.required,
      configured: true,
      ok: true,
      eventCount: result.events.length,
      lastSuccessAt: attemptedAt,
      lastAttemptAt: attemptedAt,
      lastError: null,
    });
    for (const event of result.events) {
      events.push({ ...event, feedId: feed.id });
    }
  }

  const failedRequired = statuses.filter((feed) => feed.required && !feed.ok);
  const failClosedReason = failedRequired.length
    ? failedRequired.map((feed) => feed.lastError).filter(Boolean).join(" ")
    : null;

  return {
    healthy: !failClosedReason,
    failClosedReason,
    feeds: statuses,
    events,
    refreshedAt: attemptedAt,
  };
}

export function detectDirectImportedOverlaps(
  imported: Array<CalendarEvent & { feedId?: string }>,
  holds: OccupiedRange[],
): Array<{ imported: CalendarEvent; hold: OccupiedRange }> {
  const importedRanges: OccupiedRange[] = imported.map((event) => ({
    startDate: event.startDate,
    endDate: event.endDate,
    source: "imported",
    id: event.uid,
  }));
  return findOverlaps(importedRanges, holds).map((hit) => ({
    imported: imported.find((event) => event.uid === hit.left.id)!,
    hold: hit.right,
  }));
}

export function feedsFromEnv(env: NodeJS.ProcessEnv = process.env): FeedConfig[] {
  return [
    {
      id: "airbnb",
      name: "Airbnb",
      kind: "airbnb",
      url: env.ICAL_AIRBNB_URL?.trim() || null,
      required: true,
    },
    {
      id: "vrbo",
      name: "Vrbo",
      kind: "vrbo",
      url: env.ICAL_VRBO_URL?.trim() || null,
      required: true,
    },
    {
      id: "booking",
      name: "Booking.com",
      kind: "booking",
      url: env.ICAL_BOOKING_URL?.trim() || null,
      required: false,
    },
    {
      id: "extra",
      name: "Extra calendar",
      kind: "extra",
      url: env.ICAL_EXTRA_URL?.trim() || null,
      required: false,
    },
  ];
}
