import { canBookStay, occupiedRanges, unavailableNights } from "./availability";
import { quoteStay, PricingError } from "./pricing";
import { bookingMode, calendarsConfigured, demoModeEnabled } from "./runtime";
import { getStore } from "./store";
import type { AvailabilitySnapshot } from "./store/types";
import {
  detectDirectImportedOverlaps,
  feedsFromEnv,
  refreshCalendars,
} from "./sync";
import { notifyOverlapAlert } from "./email";
import { addDays, todayInJerusalem } from "./dates";

const STALE_MS = 5 * 60 * 1000;

export async function refreshIfNeeded(force = false): Promise<void> {
  const store = getStore();
  if (!store) return;
  if (demoModeEnabled()) return;

  const meta = await store.getSyncMeta();
  const stale =
    !meta.lastRefreshAt ||
    Date.now() - new Date(meta.lastRefreshAt).getTime() > STALE_MS;
  if (!force && !stale) return;

  const envFeeds = feedsFromEnv();
  const snapshot = await refreshCalendars(envFeeds, await store.getFeedStatuses());
  for (const feed of snapshot.feeds) {
    if (feed.ok) {
      await store.replaceImportedEvents(
        feed.id,
        snapshot.events.filter((event) => event.feedId === feed.id),
      );
    }
  }
  await store.saveFeedStatuses(
    snapshot.feeds,
    snapshot.healthy,
    snapshot.failClosedReason,
  );

  const holds = await store.holds();
  const overlaps = detectDirectImportedOverlaps(snapshot.events, holds);
  for (const overlap of overlaps) {
    const message = `Imported stay ${overlap.imported.startDate}–${overlap.imported.endDate} overlaps a direct booking ${overlap.hold.startDate}–${overlap.hold.endDate}.`;
    await store.addAlert({
      kind: "overlap",
      message,
      importedUid: overlap.imported.uid,
      bookingId: overlap.hold.id ?? null,
    });
    await notifyOverlapAlert(message);
  }
}

export async function getAvailabilitySnapshot(): Promise<AvailabilitySnapshot> {
  const mode = bookingMode();
  const store = getStore();
  if (!store || mode === "unconfigured") {
    return {
      healthy: false,
      failClosedReason:
        "Direct booking is not configured yet. Please contact the host.",
      unavailableNights: [],
      ranges: [],
      minNights: 3,
      maxGuests: 12,
      advanceNoticeDays: 1,
      today: todayInJerusalem(),
      earliestCheckIn: addDays(todayInJerusalem(), 1),
      mode: "unconfigured",
    };
  }

  if (mode === "live") {
    if (!calendarsConfigured()) {
      return {
        healthy: false,
        failClosedReason:
          "Required Airbnb and Vrbo calendar feeds are not configured.",
        unavailableNights: [],
        ranges: [],
        minNights: 3,
        maxGuests: 12,
        advanceNoticeDays: 1,
        today: todayInJerusalem(),
        earliestCheckIn: addDays(todayInJerusalem(), 1),
        mode,
      };
    }
    await refreshIfNeeded(false);
  }

  const [settings, imported, holds, blocks, meta] = await Promise.all([
    store.getSettings(),
    store.listImportedEvents(),
    store.holds(),
    store.listBlocks(),
    store.getSyncMeta(),
  ]);

  const ranges = occupiedRanges({
    imported,
    holds,
    blocks: blocks.map((block) => ({
      startDate: block.startDate,
      endDate: block.endDate,
      source: "block" as const,
      id: block.id,
    })),
  });

  const healthy = mode === "demo" ? true : meta.healthy;
  return {
    healthy,
    failClosedReason: healthy ? null : meta.failClosedReason,
    unavailableNights: unavailableNights(ranges),
    ranges,
    minNights: settings.minNights,
    maxGuests: settings.maxGuests,
    advanceNoticeDays: settings.advanceNoticeDays,
    today: todayInJerusalem(),
    earliestCheckIn: addDays(todayInJerusalem(), settings.advanceNoticeDays),
    mode,
  };
}

export async function quoteRequestedStay(input: {
  checkIn: string;
  checkOut: string;
  guests: number;
}) {
  const store = getStore();
  if (!store) throw new Error("Booking is not configured.");
  const settings = await store.getSettings();
  const overrides = await store.listOverrides();
  return quoteStay({
    ...input,
    settings,
    overrides,
  });
}

export async function assertStayOpen(checkIn: string, checkOut: string) {
  const store = getStore();
  if (!store) throw new Error("Booking is not configured.");
  if (bookingMode() === "live") {
    await refreshIfNeeded(true);
    const meta = await store.getSyncMeta();
    if (!meta.healthy) {
      throw new Error(meta.failClosedReason || "Calendar sync is unavailable.");
    }
  }
  const snapshot = await getAvailabilitySnapshot();
  if (!snapshot.healthy) {
    throw new Error(snapshot.failClosedReason || "Calendar sync is unavailable.");
  }
  const settings = await store.getSettings();
  const result = canBookStay({
    checkIn,
    checkOut,
    advanceNoticeDays: settings.advanceNoticeDays,
    ranges: snapshot.ranges,
  });
  if (!result.ok) throw new Error(result.reason);
}

export async function recheckBeforePayment(bookingId: string, checkIn: string, checkOut: string) {
  const store = getStore();
  if (!store) throw new Error("Booking is not configured.");
  if (bookingMode() === "live") {
    await refreshIfNeeded(true);
    const meta = await store.getSyncMeta();
    if (!meta.healthy) {
      throw new Error(meta.failClosedReason || "Calendar sync is unavailable.");
    }
  }
  const [imported, holds, blocks] = await Promise.all([
    store.listImportedEvents(),
    store.holds(),
    store.listBlocks(),
  ]);
  const ranges = occupiedRanges({
    imported,
    holds: holds.filter((hold) => hold.id !== bookingId),
    blocks: blocks.map((block) => ({
      startDate: block.startDate,
      endDate: block.endDate,
      source: "block" as const,
      id: block.id,
    })),
  });
  const result = canBookStay({
    checkIn,
    checkOut,
    advanceNoticeDays: 0,
    ranges,
  });
  if (!result.ok) throw new Error(result.reason);
}

export { PricingError, addDays };
