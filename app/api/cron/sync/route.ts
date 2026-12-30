import { refreshIfNeeded } from "@/lib/booking-service";
import { bookingMode } from "@/lib/runtime";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  const auth = request.headers.get("authorization");
  if (secret && auth !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (bookingMode() !== "live") {
    return Response.json({ ok: true, skipped: true });
  }
  await refreshIfNeeded(true);
  return Response.json({ ok: true });
}
