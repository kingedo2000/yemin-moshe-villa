import { isAdminRequest } from "@/lib/auth";
import { refreshIfNeeded } from "@/lib/booking-service";
import { bookingMode } from "@/lib/runtime";
import { getStore } from "@/lib/store";

export async function POST() {
  if (!(await isAdminRequest())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (bookingMode() === "live") {
    await refreshIfNeeded(true);
  }
  const store = getStore();
  if (!store) {
    return Response.json({ error: "Store is not configured." }, { status: 503 });
  }
  return Response.json({
    feeds: await store.getFeedStatuses(),
    sync: await store.getSyncMeta(),
    alerts: await store.listAlerts(),
  });
}
