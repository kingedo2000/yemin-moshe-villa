import { describe, expect, it } from "vitest";
import {
  canBookStay,
  isStayAvailable,
  occupiedRanges,
  unavailableNights,
} from "@/lib/availability";
import { parseIcal } from "@/lib/ical";
import { readFileSync } from "node:fs";
import path from "node:path";

const airbnb = parseIcal(
  readFileSync(path.join(__dirname, "fixtures/airbnb.ics"), "utf8"),
).events;

describe("availability", () => {
  const ranges = occupiedRanges({
    imported: airbnb,
    holds: [
      {
        startDate: "2026-04-10",
        endDate: "2026-04-14",
        source: "direct",
        id: "direct-1",
      },
    ],
    blocks: [
      {
        startDate: "2026-04-20",
        endDate: "2026-04-22",
        source: "block",
        id: "block-1",
      },
    ],
  });

  it("treats checkout day as free for the next arrival", () => {
    expect(isStayAvailable("2026-03-15", "2026-03-18", ranges)).toBe(true);
    expect(isStayAvailable("2026-03-14", "2026-03-16", ranges)).toBe(false);
  });

  it("blocks nights covered by imported stays, direct holds, and manual blocks", () => {
    const nights = unavailableNights(ranges);
    expect(nights).toContain("2026-03-10");
    expect(nights).toContain("2026-03-14");
    expect(nights).not.toContain("2026-03-15");
    expect(nights).toContain("2026-04-10");
    expect(nights).toContain("2026-04-20");
    expect(nights).not.toContain("2026-04-22");
  });

  it("enforces advance notice in Israel time", () => {
    const now = new Date("2026-03-01T10:00:00Z");
    const tooSoon = canBookStay({
      checkIn: "2026-03-01",
      checkOut: "2026-03-05",
      advanceNoticeDays: 1,
      ranges: [],
      now,
    });
    expect(tooSoon.ok).toBe(false);

    const ok = canBookStay({
      checkIn: "2026-03-03",
      checkOut: "2026-03-07",
      advanceNoticeDays: 1,
      ranges: [],
      now,
    });
    expect(ok.ok).toBe(true);
  });
});
