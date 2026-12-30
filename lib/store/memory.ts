import { randomUUID } from "node:crypto";
import { DEFAULT_CANCELLATION, DEFAULT_RATES } from "../site";
import { createPublicToken } from "../tokens";
import { isStayAvailable } from "../availability";
import type { RateOverride } from "../pricing";
import type { CalendarEvent } from "../ical";
import type { FeedStatus } from "../sync";
import type {
  AlertRecord,
  BlockRecord,
  BookingRecord,
  SettingsRecord,
  Store,
} from "./types";

type MemoryState = {
  settings: SettingsRecord;
  overrides: RateOverride[];
  bookings: BookingRecord[];
  blocks: BlockRecord[];
  imported: Array<CalendarEvent & { feedId: string }>;
  feeds: FeedStatus[];
  alerts: AlertRecord[];
  healthy: boolean;
  failClosedReason: string | null;
  lastRefreshAt: string | null;
  lock: Promise<void>;
};

function demoImported(): Array<CalendarEvent & { feedId: string }> {
  return [
    {
      feedId: "airbnb",
      uid: "demo-airbnb-1",
      startDate: "2026-04-08",
      endDate: "2026-04-12",
      summary: "Reserved",
    },
    {
      feedId: "airbnb",
      uid: "demo-airbnb-2",
      startDate: "2026-05-20",
      endDate: "2026-05-24",
      summary: "Reserved",
    },
  ];
}

function createState(): MemoryState {
  const now = new Date().toISOString();
  return {
    settings: {
      ...DEFAULT_RATES,
      ...DEFAULT_CANCELLATION,
      instantBooking: false,
    },
    overrides: [],
    bookings: [],
    blocks: [
      {
        id: "demo-block-1",
        startDate: "2026-06-01",
        endDate: "2026-06-03",
        reason: "Owner stay",
      },
    ],
    imported: demoImported(),
    feeds: [
      {
        id: "airbnb",
        name: "Airbnb",
        kind: "airbnb",
        required: true,
        configured: true,
        ok: true,
        eventCount: 2,
        lastSuccessAt: now,
        lastAttemptAt: now,
        lastError: null,
      },
      {
        id: "vrbo",
        name: "Vrbo",
        kind: "vrbo",
        required: true,
        configured: true,
        ok: true,
        eventCount: 0,
        lastSuccessAt: now,
        lastAttemptAt: now,
        lastError: null,
      },
    ],
    alerts: [],
    healthy: true,
    failClosedReason: null,
    lastRefreshAt: now,
    lock: Promise.resolve(),
  };
}

const globalStore = globalThis as typeof globalThis & {
  __ymvMemory?: MemoryState;
};

function state(): MemoryState {
  if (!globalStore.__ymvMemory) {
    globalStore.__ymvMemory = createState();
  }
  return globalStore.__ymvMemory;
}

async function withLock<T>(fn: () => Promise<T> | T): Promise<T> {
  const current = state();
  let release: () => void = () => undefined;
  const next = new Promise<void>((resolve) => {
    release = resolve;
  });
  const previous = current.lock;
  current.lock = previous.then(() => next);
  await previous;
  try {
    return await fn();
  } finally {
    release();
  }
}

export function createMemoryStore(): Store {
  return {
    async getSettings() {
      return { ...state().settings };
    },
    async updateSettings(patch) {
      state().settings = { ...state().settings, ...patch };
      return { ...state().settings };
    },
    async listOverrides() {
      return [...state().overrides];
    },
    async upsertOverride(override) {
      const id = override.id ?? randomUUID();
      const next = { ...override, id };
      state().overrides = [
        ...state().overrides.filter((item) => item.id !== id),
        next,
      ];
      return next;
    },
    async deleteOverride(id) {
      state().overrides = state().overrides.filter((item) => item.id !== id);
    },
    async listBookings() {
      return [...state().bookings].sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt),
      );
    },
    async getBookingByToken(token) {
      return state().bookings.find((booking) => booking.publicToken === token) ?? null;
    },
    async getBookingById(id) {
      return state().bookings.find((booking) => booking.id === id) ?? null;
    },
    async createHold(input) {
      return withLock(() => {
        const holds = [
          ...state().imported.map((event) => ({
            startDate: event.startDate,
            endDate: event.endDate,
            source: "imported" as const,
          })),
          ...state().blocks.map((block) => ({
            startDate: block.startDate,
            endDate: block.endDate,
            source: "block" as const,
          })),
          ...state()
            .bookings.filter((booking) => booking.holdDates)
            .map((booking) => ({
              startDate: booking.checkIn,
              endDate: booking.checkOut,
              source: "direct" as const,
            })),
        ];
        if (!isStayAvailable(input.checkIn, input.checkOut, holds)) {
          throw new Error("dates_unavailable");
        }
        const now = new Date().toISOString();
        const booking: BookingRecord = {
          id: randomUUID(),
          publicToken: createPublicToken(),
          status: input.status,
          checkIn: input.checkIn,
          checkOut: input.checkOut,
          guests: input.guests,
          guestName: input.guestName,
          guestEmail: input.guestEmail,
          guestPhone: input.guestPhone ?? null,
          guestMessage: input.guestMessage ?? null,
          quote: input.quote,
          totalUsd: input.quote.totalUsd,
          paymentMethod: "unpaid",
          stripeSessionId: null,
          holdDates: true,
          createdAt: now,
          updatedAt: now,
        };
        state().bookings.push(booking);
        return booking;
      });
    },
    async updateBooking(id, patch) {
      const booking = state().bookings.find((item) => item.id === id);
      if (!booking) throw new Error("Booking not found");
      Object.assign(booking, patch, { updatedAt: new Date().toISOString() });
      return { ...booking };
    },
    async listBlocks() {
      return [...state().blocks];
    },
    async createBlock(input) {
      const block = {
        id: randomUUID(),
        startDate: input.startDate,
        endDate: input.endDate,
        reason: input.reason ?? null,
      };
      state().blocks.push(block);
      return block;
    },
    async deleteBlock(id) {
      state().blocks = state().blocks.filter((block) => block.id !== id);
    },
    async listImportedEvents() {
      return [...state().imported];
    },
    async replaceImportedEvents(feedId, events) {
      state().imported = [
        ...state().imported.filter((event) => event.feedId !== feedId),
        ...events.map((event) => ({ ...event, feedId })),
      ];
    },
    async getFeedStatuses() {
      return [...state().feeds];
    },
    async saveFeedStatuses(feeds, healthy, reason) {
      state().feeds = feeds;
      state().healthy = healthy;
      state().failClosedReason = reason;
      state().lastRefreshAt = new Date().toISOString();
    },
    async getSyncMeta() {
      return {
        healthy: state().healthy,
        failClosedReason: state().failClosedReason,
        lastRefreshAt: state().lastRefreshAt,
      };
    },
    async listAlerts() {
      return [...state().alerts];
    },
    async addAlert(alert) {
      state().alerts.unshift({
        ...alert,
        id: randomUUID(),
        createdAt: new Date().toISOString(),
        resolvedAt: null,
      });
    },
    async resolveAlert(id) {
      const alert = state().alerts.find((item) => item.id === id);
      if (alert) alert.resolvedAt = new Date().toISOString();
    },
    async holds() {
      return state()
        .bookings.filter((booking) => booking.holdDates)
        .map((booking) => ({
          startDate: booking.checkIn,
          endDate: booking.checkOut,
          source: "direct" as const,
          id: booking.id,
        }));
    },
  };
}
