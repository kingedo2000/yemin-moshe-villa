import { getAvailabilitySnapshot } from "@/lib/booking-service";

export async function GET() {
  const snapshot = await getAvailabilitySnapshot();
  return Response.json({
    healthy: snapshot.healthy,
    failClosedReason: snapshot.failClosedReason,
    unavailableNights: snapshot.unavailableNights,
    minNights: snapshot.minNights,
    maxGuests: snapshot.maxGuests,
    advanceNoticeDays: snapshot.advanceNoticeDays,
    today: snapshot.today,
    earliestCheckIn: snapshot.earliestCheckIn,
    mode: snapshot.mode,
  });
}
