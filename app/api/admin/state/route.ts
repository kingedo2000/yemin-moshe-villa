import { isAdminRequest } from "@/lib/auth";
import { refreshIfNeeded } from "@/lib/booking-service";
import { bookingMode } from "@/lib/runtime";
import { getStore } from "@/lib/store";

export async function GET() {
  if (!(await isAdminRequest())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const store = getStore();
  if (!store) {
    return Response.json({ error: "Store is not configured." }, { status: 503 });
  }
  if (bookingMode() === "live") {
    await refreshIfNeeded(false);
  }
  const [settings, overrides, bookings, blocks, feeds, alerts, sync] = await Promise.all([
    store.getSettings(),
    store.listOverrides(),
    store.listBookings(),
    store.listBlocks(),
    store.getFeedStatuses(),
    store.listAlerts(),
    store.getSyncMeta(),
  ]);
  return Response.json({
    mode: bookingMode(),
    settings,
    overrides,
    bookings: bookings.map((booking) => ({
      ...booking,
      publicToken: undefined,
    })),
    blocks,
    feeds,
    alerts,
    sync,
    exportPath: process.env.ICAL_EXPORT_TOKEN
      ? `/api/calendar/export?token=${process.env.ICAL_EXPORT_TOKEN}`
      : null,
  });
}
