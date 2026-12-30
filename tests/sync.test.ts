import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  detectDirectImportedOverlaps,
  refreshCalendars,
  type FeedConfig,
  type FetchLike,
} from "@/lib/sync";
import { exportIcal } from "@/lib/ical";
import { demoModeEnabled, bookingMode } from "@/lib/runtime";

const fixture = (name: string) =>
  readFileSync(path.join(__dirname, "fixtures", name), "utf8");

function fetcherFor(map: Record<string, { status?: number; body: string }>): FetchLike {
  return async (url) => {
    const hit = map[url];
    if (!hit) {
      return { ok: false, status: 404, text: async () => "missing" };
    }
    const status = hit.status ?? 200;
    return {
      ok: status >= 200 && status < 300,
      status,
      text: async () => hit.body,
    };
  };
}

const feeds: FeedConfig[] = [
  {
    id: "airbnb",
    name: "Airbnb",
    kind: "airbnb",
    url: "https://example.test/airbnb.ics",
    required: true,
  },
  {
    id: "vrbo",
    name: "Vrbo",
    kind: "vrbo",
    url: "https://example.test/vrbo.ics",
    required: true,
  },
];

describe("calendar sync", () => {
  it("imports Airbnb events and accepts an empty Vrbo feed", async () => {
    const snapshot = await refreshCalendars(
      feeds,
      [],
      fetcherFor({
        "https://example.test/airbnb.ics": { body: fixture("airbnb.ics") },
        "https://example.test/vrbo.ics": { body: fixture("vrbo-empty.ics") },
      }),
    );
    expect(snapshot.healthy).toBe(true);
    expect(snapshot.events).toHaveLength(3);
    expect(snapshot.feeds.find((feed) => feed.id === "vrbo")?.eventCount).toBe(0);
    expect(snapshot.feeds.every((feed) => feed.lastSuccessAt)).toBe(true);
  });

  it("fails closed when a required feed is missing, unreachable, or invalid", async () => {
    const missing = await refreshCalendars(
      [{ ...feeds[0], url: null }, feeds[1]],
      [],
      fetcherFor({
        "https://example.test/vrbo.ics": { body: fixture("vrbo-empty.ics") },
      }),
    );
    expect(missing.healthy).toBe(false);
    expect(missing.failClosedReason).toMatch(/not configured/);

    const httpFail = await refreshCalendars(
      feeds,
      [],
      fetcherFor({
        "https://example.test/airbnb.ics": { status: 503, body: "nope" },
        "https://example.test/vrbo.ics": { body: fixture("vrbo-empty.ics") },
      }),
    );
    expect(httpFail.healthy).toBe(false);

    const invalid = await refreshCalendars(
      feeds,
      [],
      fetcherFor({
        "https://example.test/airbnb.ics": { body: fixture("airbnb.ics") },
        "https://example.test/vrbo.ics": { body: fixture("invalid.html") },
      }),
    );
    expect(invalid.healthy).toBe(false);
    expect(invalid.failClosedReason).toMatch(/Vrbo/);
  });

  it("alerts when an imported stay overlaps a direct hold", () => {
    const overlaps = detectDirectImportedOverlaps(
      [
        {
          uid: "airbnb-1",
          startDate: "2026-03-10",
          endDate: "2026-03-15",
          summary: "Reserved",
        },
      ],
      [
        {
          startDate: "2026-03-14",
          endDate: "2026-03-18",
          source: "direct",
          id: "direct-9",
        },
      ],
    );
    expect(overlaps).toHaveLength(1);
    expect(overlaps[0].hold.id).toBe("direct-9");
  });

  it("does not re-export imported events", () => {
    const exported = exportIcal([
      {
        uid: "direct-1@yeminmoshevilla.com",
        startDate: "2026-08-01",
        endDate: "2026-08-05",
      },
    ]);
    expect(exported).toContain("direct-1@yeminmoshevilla.com");
    expect(exported).not.toContain("airbnb-reserved");
  });
});

describe("demo mode guard", () => {
  it("cannot be enabled on a production deployment", () => {
    expect(
      demoModeEnabled({
        DEMO_MODE: "true",
        VERCEL_ENV: "production",
        NODE_ENV: "production",
      }),
    ).toBe(false);
    expect(
      bookingMode({
        DEMO_MODE: "true",
        VERCEL_ENV: "preview",
        NODE_ENV: "production",
      }),
    ).toBe("demo");
  });
});
