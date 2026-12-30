import { getStore } from "@/lib/store";
import { formatUsd } from "@/lib/pricing";
import { ContactFallback } from "@/components/ContactFallback";
import { PayButton } from "@/components/PayButton";

export default async function BookingStatusPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const store = getStore();
  if (!store) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16">
        <ContactFallback />
      </div>
    );
  }
  const booking = await store.getBookingByToken(token);
  if (!booking) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16">
        <h1 className="font-serif text-4xl">Booking not found</h1>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <h1 className="font-serif text-5xl">Your request</h1>
      <p className="mt-4 text-muted">
        {booking.checkIn} to {booking.checkOut} · {booking.guests} guests
      </p>
      <p className="mt-2">Status: {booking.status.replace("_", " ")}</p>
      <p className="mt-2">Total: {formatUsd(booking.totalUsd)}</p>
      {booking.status === "awaiting_payment" || booking.status === "approved" ? (
        <div className="mt-8">
          <PayButton token={booking.publicToken} />
        </div>
      ) : null}
    </div>
  );
}
