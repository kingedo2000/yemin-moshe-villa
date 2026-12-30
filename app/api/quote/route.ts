import { quoteRequestedStay, PricingError } from "@/lib/booking-service";
import { getStore } from "@/lib/store";

export async function POST(request: Request) {
  if (!getStore()) {
    return Response.json(
      { error: "Direct booking is not configured yet." },
      { status: 503 },
    );
  }
  try {
    const body = await request.json();
    const quote = await quoteRequestedStay({
      checkIn: String(body.checkIn || ""),
      checkOut: String(body.checkOut || ""),
      guests: Number(body.guests),
    });
    return Response.json({ quote });
  } catch (error) {
    const message =
      error instanceof PricingError || error instanceof Error
        ? error.message
        : "Could not price this stay.";
    return Response.json({ error: message }, { status: 400 });
  }
}
