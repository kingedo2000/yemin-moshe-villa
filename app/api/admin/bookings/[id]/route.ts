import { isAdminRequest } from "@/lib/auth";
import { recheckBeforePayment, refreshIfNeeded } from "@/lib/booking-service";
import {
  notifyBookingApproved,
  notifyBookingDeclined,
  notifyBookingPaid,
} from "@/lib/email";
import { bookingMode } from "@/lib/runtime";
import { SITE_URL } from "@/lib/site";
import { getStore } from "@/lib/store";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!(await isAdminRequest())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const store = getStore();
  if (!store) {
    return Response.json({ error: "Store is not configured." }, { status: 503 });
  }
  const { id } = await context.params;
  const booking = await store.getBookingById(id);
  if (!booking) {
    return Response.json({ error: "Booking not found." }, { status: 404 });
  }
  const body = await request.json();
  const action = String(body.action || "");

  if (action === "approve") {
    if (bookingMode() === "live") {
      await refreshIfNeeded(true);
    }
    try {
      await recheckBeforePayment(booking.id, booking.checkIn, booking.checkOut);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Dates unavailable.";
      return Response.json({ error: message }, { status: 409 });
    }
    const updated = await store.updateBooking(id, {
      status: "awaiting_payment",
      holdDates: true,
    });
    if (bookingMode() !== "demo") {
      await notifyBookingApproved(
        updated,
        `${SITE_URL}/booking/${updated.publicToken}`,
      );
    }
    return Response.json({ booking: updated });
  }

  if (action === "decline") {
    const updated = await store.updateBooking(id, {
      status: "declined",
      holdDates: false,
    });
    if (bookingMode() !== "demo") await notifyBookingDeclined(updated);
    return Response.json({ booking: updated });
  }

  if (action === "cancel") {
    const updated = await store.updateBooking(id, {
      status: "cancelled",
      holdDates: false,
    });
    return Response.json({ booking: updated });
  }

  if (action === "mark_paid") {
    try {
      await recheckBeforePayment(booking.id, booking.checkIn, booking.checkOut);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Dates unavailable.";
      return Response.json({ error: message }, { status: 409 });
    }
    const updated = await store.updateBooking(id, {
      status: "paid",
      paymentMethod: "manual",
      holdDates: true,
    });
    if (bookingMode() !== "demo") await notifyBookingPaid(updated);
    return Response.json({ booking: updated });
  }

  return Response.json({ error: "Unknown action." }, { status: 400 });
}
