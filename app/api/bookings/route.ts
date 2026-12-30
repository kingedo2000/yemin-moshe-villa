import { assertStayOpen, quoteRequestedStay } from "@/lib/booking-service";
import { notifyBookingRequested } from "@/lib/email";
import { bookingMode, instantBookingEnabled } from "@/lib/runtime";
import { looksLikeSpam, rateLimit } from "@/lib/spam";
import { getStore } from "@/lib/store";
import { getStripe } from "@/lib/stripe";
import { SITE_URL } from "@/lib/site";

export async function POST(request: Request) {
  const store = getStore();
  if (!store) {
    return Response.json(
      {
        error:
          "Direct booking is not configured. Please contact the host by WhatsApp or email.",
      },
      { status: 503 },
    );
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(ip)) {
    return Response.json({ error: "Please wait before sending another request." }, { status: 429 });
  }

  const body = await request.json();
  if (looksLikeSpam(body)) {
    return Response.json({ error: "The request could not be accepted." }, { status: 400 });
  }

  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  if (!name || !email || !email.includes("@")) {
    return Response.json({ error: "Name and a valid email are required." }, { status: 400 });
  }

  try {
    const checkIn = String(body.checkIn || "");
    const checkOut = String(body.checkOut || "");
    const guests = Number(body.guests);
    await assertStayOpen(checkIn, checkOut);
    const quote = await quoteRequestedStay({ checkIn, checkOut, guests });
    const settings = await store.getSettings();
    const instant = settings.instantBooking || instantBookingEnabled();
    const booking = await store.createHold({
      status: instant ? "awaiting_payment" : "pending",
      checkIn,
      checkOut,
      guests,
      guestName: name,
      guestEmail: email,
      guestPhone: String(body.phone || "").trim() || null,
      guestMessage: String(body.message || "").trim() || null,
      quote,
    });

    if (bookingMode() !== "demo") {
      await notifyBookingRequested(booking);
    }

    if (instant) {
      const stripe = getStripe();
      if (stripe && bookingMode() === "live") {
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
        await store.updateBooking(booking.id, { stripeSessionId: session.id });
        return Response.json({
          token: booking.publicToken,
          checkoutUrl: session.url,
        });
      }
    }

    return Response.json({
      token: booking.publicToken,
      message:
        bookingMode() === "demo"
          ? "Demo request recorded in this preview only. No real booking was made."
          : "Request received. The host will review it and email you if the dates are approved.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "The request could not be sent.";
    const status = message === "dates_unavailable" ? 409 : 400;
    return Response.json(
      {
        error:
          message === "dates_unavailable"
            ? "Those dates are no longer available."
            : message,
      },
      { status },
    );
  }
}
