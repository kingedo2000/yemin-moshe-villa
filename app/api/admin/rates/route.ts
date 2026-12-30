import { isAdminRequest } from "@/lib/auth";
import { getStore } from "@/lib/store";

export async function POST(request: Request) {
  if (!(await isAdminRequest())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const store = getStore();
  if (!store) {
    return Response.json({ error: "Store is not configured." }, { status: 503 });
  }
  const body = await request.json();
  if (body.deleteId) {
    await store.deleteOverride(String(body.deleteId));
    return Response.json({ ok: true });
  }
  const override = await store.upsertOverride({
    id: body.id,
    name: body.name,
    startDate: String(body.startDate),
    endDate: String(body.endDate),
    nightlyUsd: body.nightlyUsd === "" || body.nightlyUsd == null ? null : Number(body.nightlyUsd),
    minNights: body.minNights === "" || body.minNights == null ? null : Number(body.minNights),
  });
  return Response.json({ override });
}
