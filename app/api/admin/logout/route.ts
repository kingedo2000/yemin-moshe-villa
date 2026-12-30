import { adminCookieName } from "@/lib/auth";
import { cookies } from "next/headers";

export async function POST() {
  const jar = await cookies();
  jar.delete(adminCookieName());
  return Response.json({ ok: true });
}
