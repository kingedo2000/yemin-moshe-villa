import type { OccupiedRange } from "../availability";
import type { RateOverride, RateSettings, Quote } from "../pricing";
import type { CancellationPolicy } from "../cancellation";
import type { FeedStatus } from "../sync";
import type { CalendarEvent } from "../ical";

export type BookingStatus =
  | "pending"
  | "approved"
  | "awaiting_payment"
  | "paid"
  | "declined"
  | "cancelled"
  | "expired";

export type BookingRecord = {
  id: string;
  publicToken: string;
  status: BookingStatus;
  checkIn: string;
  checkOut: string;
  guests: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string | null;
  guestMessage: string | null;
  quote: Quote;
  totalUsd: number;
  paymentMethod: "stripe" | "manual" | "unpaid" | null;
  stripeSessionId: string | null;
  holdDates: boolean;
  createdAt: string;
  updatedAt: string;
};

export type BlockRecord = {
  id: string;
  startDate: string;
  endDate: string;
  reason: string | null;
};

export type AlertRecord = {
  id: string;
  kind: string;
  message: string;
  importedUid: string | null;
  bookingId: string | null;
  createdAt: string;
  resolvedAt: string | null;
};

export type SettingsRecord = RateSettings &
  CancellationPolicy & {
    instantBooking: boolean;
  };

export type AvailabilitySnapshot = {
  healthy: boolean;
  failClosedReason: string | null;
  unavailableNights: string[];
  ranges: OccupiedRange[];
  minNights: number;
  maxGuests: number;
  advanceNoticeDays: number;
  today: string;
  earliestCheckIn: string;
  mode: "demo" | "live" | "unconfigured";
};

export type Store = {
  getSettings(): Promise<SettingsRecord>;
  updateSettings(patch: Partial<SettingsRecord>): Promise<SettingsRecord>;
  listOverrides(): Promise<RateOverride[]>;
  upsertOverride(override: RateOverride): Promise<RateOverride>;
  deleteOverride(id: string): Promise<void>;
  listBookings(): Promise<BookingRecord[]>;
  getBookingByToken(token: string): Promise<BookingRecord | null>;
  getBookingById(id: string): Promise<BookingRecord | null>;
  createHold(input: {
    status: BookingStatus;
    checkIn: string;
    checkOut: string;
    guests: number;
    guestName: string;
    guestEmail: string;
    guestPhone?: string | null;
    guestMessage?: string | null;
    quote: Quote;
  }): Promise<BookingRecord>;
  updateBooking(
    id: string,
    patch: Partial<BookingRecord>,
  ): Promise<BookingRecord>;
  listBlocks(): Promise<BlockRecord[]>;
  createBlock(input: {
    startDate: string;
    endDate: string;
    reason?: string | null;
  }): Promise<BlockRecord>;
  deleteBlock(id: string): Promise<void>;
  listImportedEvents(): Promise<Array<CalendarEvent & { feedId: string }>>;
  replaceImportedEvents(
    feedId: string,
    events: CalendarEvent[],
  ): Promise<void>;
  getFeedStatuses(): Promise<FeedStatus[]>;
  saveFeedStatuses(feeds: FeedStatus[], healthy: boolean, reason: string | null): Promise<void>;
  getSyncMeta(): Promise<{
    healthy: boolean;
    failClosedReason: string | null;
    lastRefreshAt: string | null;
  }>;
  listAlerts(): Promise<AlertRecord[]>;
  addAlert(alert: Omit<AlertRecord, "id" | "createdAt" | "resolvedAt">): Promise<void>;
  resolveAlert(id: string): Promise<void>;
  holds(): Promise<OccupiedRange[]>;
};
