import { getServiceClient } from "../supabase";
import { createPublicToken } from "../tokens";
import type { CalendarEvent } from "../ical";
import type { RateOverride } from "../pricing";
import type { FeedStatus } from "../sync";
import type {
  AlertRecord,
  BlockRecord,
  BookingRecord,
  BookingStatus,
  SettingsRecord,
  Store,
} from "./types";
import type { Quote } from "../pricing";

function mapSettings(row: Record<string, unknown>): SettingsRecord {
  return {
    nightlyUsd: Number(row.nightly_usd),
    cleaningUsd: Number(row.cleaning_usd),
    extraGuestUsd: Number(row.extra_guest_usd),
    extraGuestAfter: Number(row.extra_guest_after),
    minNights: Number(row.min_nights),
    advanceNoticeDays: Number(row.advance_notice_days),
    weeklyDiscountPercent: Number(row.weekly_discount_percent),
    monthlyDiscountPercent: Number(row.monthly_discount_percent),
    maxGuests: Number(row.max_guests),
    taxPercent: Number(row.tax_percent),
    instantBooking: Boolean(row.instant_booking),
    fullRefundDays: Number(row.full_refund_days),
    partialRefundDays: Number(row.partial_refund_days),
    partialRefundPercent: Number(row.partial_refund_percent),
  };
}

function mapBooking(row: Record<string, unknown>): BookingRecord {
  return {
    id: String(row.id),
    publicToken: String(row.public_token),
    status: row.status as BookingStatus,
    checkIn: String(row.check_in),
    checkOut: String(row.check_out),
    guests: Number(row.guests),
    guestName: String(row.guest_name),
    guestEmail: String(row.guest_email),
    guestPhone: (row.guest_phone as string | null) ?? null,
    guestMessage: (row.guest_message as string | null) ?? null,
    quote: row.quote as Quote,
    totalUsd: Number(row.total_usd),
    paymentMethod: (row.payment_method as BookingRecord["paymentMethod"]) ?? null,
    stripeSessionId: (row.stripe_session_id as string | null) ?? null,
    holdDates: Boolean(row.hold_dates),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function createSupabaseStore(): Store {
  const db = getServiceClient();

  return {
    async getSettings() {
      const { data, error } = await db
        .from("property_settings")
        .select("*")
        .eq("id", 1)
        .single();
      if (error) throw error;
      return mapSettings(data);
    },
    async updateSettings(patch) {
      const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (patch.nightlyUsd !== undefined) payload.nightly_usd = patch.nightlyUsd;
      if (patch.cleaningUsd !== undefined) payload.cleaning_usd = patch.cleaningUsd;
      if (patch.extraGuestUsd !== undefined) payload.extra_guest_usd = patch.extraGuestUsd;
      if (patch.extraGuestAfter !== undefined) payload.extra_guest_after = patch.extraGuestAfter;
      if (patch.minNights !== undefined) payload.min_nights = patch.minNights;
      if (patch.advanceNoticeDays !== undefined) payload.advance_notice_days = patch.advanceNoticeDays;
      if (patch.weeklyDiscountPercent !== undefined) payload.weekly_discount_percent = patch.weeklyDiscountPercent;
      if (patch.monthlyDiscountPercent !== undefined) payload.monthly_discount_percent = patch.monthlyDiscountPercent;
      if (patch.maxGuests !== undefined) payload.max_guests = patch.maxGuests;
      if (patch.taxPercent !== undefined) payload.tax_percent = patch.taxPercent;
      if (patch.instantBooking !== undefined) payload.instant_booking = patch.instantBooking;
      if (patch.fullRefundDays !== undefined) payload.full_refund_days = patch.fullRefundDays;
      if (patch.partialRefundDays !== undefined) payload.partial_refund_days = patch.partialRefundDays;
      if (patch.partialRefundPercent !== undefined) payload.partial_refund_percent = patch.partialRefundPercent;
      const { data, error } = await db
        .from("property_settings")
        .update(payload)
        .eq("id", 1)
        .select("*")
        .single();
      if (error) throw error;
      return mapSettings(data);
    },
    async listOverrides() {
      const { data, error } = await db.from("rate_overrides").select("*").order("start_date");
      if (error) throw error;
      return (data ?? []).map((row) => ({
        id: String(row.id),
        name: row.name ?? undefined,
        startDate: row.start_date,
        endDate: row.end_date,
        nightlyUsd: row.nightly_usd === null ? null : Number(row.nightly_usd),
        minNights: row.min_nights,
      }));
    },
    async upsertOverride(override: RateOverride) {
      const payload = {
        name: override.name ?? null,
        start_date: override.startDate,
        end_date: override.endDate,
        nightly_usd: override.nightlyUsd ?? null,
        min_nights: override.minNights ?? null,
      };
      if (override.id) {
        const { data, error } = await db
          .from("rate_overrides")
          .update(payload)
          .eq("id", override.id)
          .select("*")
          .single();
        if (error) throw error;
        return {
          id: String(data.id),
          name: data.name ?? undefined,
          startDate: data.start_date,
          endDate: data.end_date,
          nightlyUsd: data.nightly_usd === null ? null : Number(data.nightly_usd),
          minNights: data.min_nights,
        };
      }
      const { data, error } = await db
        .from("rate_overrides")
        .insert(payload)
        .select("*")
        .single();
      if (error) throw error;
      return {
        id: String(data.id),
        name: data.name ?? undefined,
        startDate: data.start_date,
        endDate: data.end_date,
        nightlyUsd: data.nightly_usd === null ? null : Number(data.nightly_usd),
        minNights: data.min_nights,
      };
    },
    async deleteOverride(id) {
      const { error } = await db.from("rate_overrides").delete().eq("id", id);
      if (error) throw error;
    },
    async listBookings() {
      const { data, error } = await db
        .from("bookings")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []).map(mapBooking);
    },
    async getBookingByToken(token) {
      const { data, error } = await db
        .from("bookings")
        .select("*")
        .eq("public_token", token)
        .maybeSingle();
      if (error) throw error;
      return data ? mapBooking(data) : null;
    },
    async getBookingById(id) {
      const { data, error } = await db.from("bookings").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data ? mapBooking(data) : null;
    },
    async createHold(input) {
      const token = createPublicToken();
      const { data, error } = await db.rpc("create_booking_hold", {
        p_public_token: token,
        p_status: input.status,
        p_check_in: input.checkIn,
        p_check_out: input.checkOut,
        p_guests: input.guests,
        p_guest_name: input.guestName,
        p_guest_email: input.guestEmail,
        p_guest_phone: input.guestPhone ?? null,
        p_guest_message: input.guestMessage ?? null,
        p_quote: input.quote,
        p_total_usd: input.quote.totalUsd,
      });
      if (error) {
        if (error.message?.includes("dates_unavailable") || error.code === "23P01") {
          throw new Error("dates_unavailable");
        }
        throw error;
      }
      return mapBooking(data as Record<string, unknown>);
    },
    async updateBooking(id, patch) {
      const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (patch.status) payload.status = patch.status;
      if (patch.paymentMethod) payload.payment_method = patch.paymentMethod;
      if (patch.stripeSessionId !== undefined) payload.stripe_session_id = patch.stripeSessionId;
      if (patch.holdDates !== undefined) payload.hold_dates = patch.holdDates;
      const { data, error } = await db
        .from("bookings")
        .update(payload)
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw error;
      return mapBooking(data);
    },
    async listBlocks() {
      const { data, error } = await db.from("calendar_blocks").select("*").order("start_date");
      if (error) throw error;
      return (data ?? []).map(
        (row): BlockRecord => ({
          id: String(row.id),
          startDate: row.start_date,
          endDate: row.end_date,
          reason: row.reason,
        }),
      );
    },
    async createBlock(input) {
      const { data, error } = await db
        .from("calendar_blocks")
        .insert({
          start_date: input.startDate,
          end_date: input.endDate,
          reason: input.reason ?? null,
        })
        .select("*")
        .single();
      if (error) throw error;
      return {
        id: String(data.id),
        startDate: data.start_date,
        endDate: data.end_date,
        reason: data.reason,
      };
    },
    async deleteBlock(id) {
      const { error } = await db.from("calendar_blocks").delete().eq("id", id);
      if (error) throw error;
    },
    async listImportedEvents() {
      const { data, error } = await db.from("imported_events").select("*");
      if (error) throw error;
      return (data ?? []).map((row) => ({
        feedId: row.feed_id,
        uid: row.uid,
        startDate: row.start_date,
        endDate: row.end_date,
        summary: row.summary,
      }));
    },
    async replaceImportedEvents(feedId, events: CalendarEvent[]) {
      const { error: delError } = await db.from("imported_events").delete().eq("feed_id", feedId);
      if (delError) throw delError;
      if (!events.length) return;
      const { error } = await db.from("imported_events").insert(
        events.map((event) => ({
          feed_id: feedId,
          uid: event.uid,
          start_date: event.startDate,
          end_date: event.endDate,
          summary: event.summary || "Reserved",
        })),
      );
      if (error) throw error;
    },
    async getFeedStatuses() {
      const { data, error } = await db.from("calendar_feeds").select("*");
      if (error) throw error;
      return (data ?? []).map(
        (row): FeedStatus => ({
          id: row.id,
          name: row.name,
          kind: row.kind,
          required: row.required,
          configured: Boolean(row.url),
          ok: !row.last_error && Boolean(row.last_success_at),
          eventCount: row.last_event_count ?? 0,
          lastSuccessAt: row.last_success_at,
          lastAttemptAt: row.last_attempt_at,
          lastError: row.last_error,
        }),
      );
    },
    async saveFeedStatuses(feeds, healthy, reason) {
      for (const feed of feeds) {
        const { error } = await db
          .from("calendar_feeds")
          .update({
            last_success_at: feed.lastSuccessAt,
            last_attempt_at: feed.lastAttemptAt,
            last_error: feed.lastError,
            last_event_count: feed.eventCount,
            updated_at: new Date().toISOString(),
          })
          .eq("id", feed.id);
        if (error) throw error;
      }
      const { error } = await db
        .from("sync_state")
        .update({
          healthy,
          fail_closed_reason: reason,
          last_refresh_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", 1);
      if (error) throw error;
    },
    async getSyncMeta() {
      const { data, error } = await db.from("sync_state").select("*").eq("id", 1).single();
      if (error) throw error;
      return {
        healthy: Boolean(data.healthy),
        failClosedReason: data.fail_closed_reason,
        lastRefreshAt: data.last_refresh_at,
      };
    },
    async listAlerts() {
      const { data, error } = await db
        .from("sync_alerts")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []).map(
        (row): AlertRecord => ({
          id: String(row.id),
          kind: row.kind,
          message: row.message,
          importedUid: row.imported_uid,
          bookingId: row.booking_id,
          createdAt: row.created_at,
          resolvedAt: row.resolved_at,
        }),
      );
    },
    async addAlert(alert) {
      const { error } = await db.from("sync_alerts").insert({
        kind: alert.kind,
        message: alert.message,
        imported_uid: alert.importedUid,
        booking_id: alert.bookingId,
      });
      if (error) throw error;
    },
    async resolveAlert(id) {
      const { error } = await db
        .from("sync_alerts")
        .update({ resolved_at: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
    },
    async holds() {
      const { data, error } = await db
        .from("bookings")
        .select("id, check_in, check_out, hold_dates, status")
        .eq("hold_dates", true)
        .in("status", ["pending", "approved", "awaiting_payment", "paid"]);
      if (error) throw error;
      return (data ?? []).map((row) => ({
        startDate: row.check_in,
        endDate: row.check_out,
        source: "direct" as const,
        id: row.id,
      }));
    },
  };
}
