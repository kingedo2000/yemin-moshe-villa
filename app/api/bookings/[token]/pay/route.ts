import { recheckBeforePayment } from "@/lib/booking-service";
import { bookingMode } from "@/lib/runtime";
import { getStore } from "@/lib/store";
import { getStripe } from "@/lib/stripe";
import { SITE_URL } from "@/lib/site";

export async function POST(
  _request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const store = getStore();
  if (!store) {
    return Response.json({ error: "Booking is not configured." }, { status: 503 });
  }
  const { token } = await context.params;
  const booking = await store.getBookingByToken(token);
  if (!booking) {
    return Response.json({ error: "Booking not found." }, { status: 404 });
  }
  if (!["approved", "awaiting_payment"].includes(booking.status)) {
    return Response.json({ error: "This booking is not ready for payment." }, { status: 400 });
  }

  try {
    await recheckBeforePayment(booking.id, booking.checkIn, booking.checkOut);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Calendar sync failed.";
    return Response.json({ error: message }, { status: 409 });
  }

  if (bookingMode() === "demo") {
    return Response.json({
      message: "Demo mode: no payment is collected.",
    });
  }

  const stripe = getStripe();
  if (!stripe) {
    return Response.json({
      message:
        "Online payment is not configured. The host can mark this booking paid after arranging payment.",
    });
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: booking.guestEmail,
    success_url: `${SITE_URL}/booking/${booking.publicToken}?paid=1`,
    cancel_url: `${SITE_URL}/booking/${booking.publicToken}`,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: Math.round(booking.totalUsd * 100),
          product_data: {
            name: `Yemin Moshe Villa, ${booking.checkIn} to ${booking.checkOut}`,
          },
        },
      },
    ],
    metadata: { bookingId: booking.id },
  });
  await store.updateBooking(booking.id, {
    status: "awaiting_payment",
    stripeSessionId: session.id,
  });
  return Response.json({ checkoutUrl: session.url });
}
