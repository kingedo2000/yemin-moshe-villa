import { notifyBookingPaid } from "@/lib/email";
import { getStore } from "@/lib/store";
import { getStripe } from "@/lib/stripe";

export async function POST(request: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) {
    return Response.json({ error: "Stripe is not configured." }, { status: 503 });
  }
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return Response.json({ error: "Missing signature." }, { status: 400 });
  }
  const payload = await request.text();
  let event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, secret);
  } catch {
    return Response.json({ error: "Invalid signature." }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const bookingId = session.metadata?.bookingId;
    const store = getStore();
    if (bookingId && store) {
      const booking = await store.updateBooking(bookingId, {
        status: "paid",
        paymentMethod: "stripe",
        holdDates: true,
      });
      await notifyBookingPaid(booking);
    }
  }

  return Response.json({ received: true });
}
