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
    await store.deleteBlock(String(body.deleteId));
    return Response.json({ ok: true });
  }
  const block = await store.createBlock({
    startDate: String(body.startDate),
    endDate: String(body.endDate),
    reason: body.reason ? String(body.reason) : null,
  });
  return Response.json({ block });
}
