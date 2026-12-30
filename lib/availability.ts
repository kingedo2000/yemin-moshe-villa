import { addDays, rangesOverlap, todayInJerusalem } from "./dates";
import type { CalendarEvent } from "./ical";

export type OccupiedRange = {
  startDate: string;
  endDate: string;
  source: "imported" | "direct" | "block";
  id?: string;
};

export type AvailabilityInput = {
  imported: CalendarEvent[];
  holds: OccupiedRange[];
  blocks: OccupiedRange[];
};

export function occupiedRanges(input: AvailabilityInput): OccupiedRange[] {
  return [
    ...input.imported.map((event) => ({
      startDate: event.startDate,
      endDate: event.endDate,
      source: "imported" as const,
      id: event.uid,
    })),
    ...input.holds,
    ...input.blocks,
  ];
}

export function isStayAvailable(
  checkIn: string,
  checkOut: string,
  ranges: OccupiedRange[],
): boolean {
  return !ranges.some((range) =>
    rangesOverlap(checkIn, checkOut, range.startDate, range.endDate),
  );
}

export function unavailableNights(ranges: OccupiedRange[]): string[] {
  const nights = new Set<string>();
  for (const range of ranges) {
    let cursor = range.startDate;
    while (cursor < range.endDate) {
      nights.add(cursor);
      cursor = addDays(cursor, 1);
    }
  }
  return [...nights].sort();
}

export function findOverlaps(
  left: OccupiedRange[],
  right: OccupiedRange[],
): Array<{ left: OccupiedRange; right: OccupiedRange }> {
  const hits: Array<{ left: OccupiedRange; right: OccupiedRange }> = [];
  for (const a of left) {
    for (const b of right) {
      if (rangesOverlap(a.startDate, a.endDate, b.startDate, b.endDate)) {
        hits.push({ left: a, right: b });
      }
    }
  }
  return hits;
}

export function earliestCheckIn(
  advanceNoticeDays: number,
  now = new Date(),
): string {
  return addDays(todayInJerusalem(now), advanceNoticeDays);
}

export function canBookStay(options: {
  checkIn: string;
  checkOut: string;
  advanceNoticeDays: number;
  ranges: OccupiedRange[];
  now?: Date;
}): { ok: true } | { ok: false; reason: string } {
  const earliest = earliestCheckIn(options.advanceNoticeDays, options.now);
  if (options.checkIn < earliest) {
    return {
      ok: false,
      reason: `Check-in must be at least ${options.advanceNoticeDays} day(s) from today.`,
    };
  }
  if (!isStayAvailable(options.checkIn, options.checkOut, options.ranges)) {
    return { ok: false, reason: "Those dates are no longer available." };
  }
  return { ok: true };
}
