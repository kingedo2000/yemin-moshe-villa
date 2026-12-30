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
  const settings = await store.updateSettings(body);
  return Response.json({ settings });
}
