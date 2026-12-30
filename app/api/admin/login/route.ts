import {
  adminConfigured,
  adminCookieName,
  createAdminSessionValue,
  passwordsMatch,
} from "@/lib/auth";
import { cookies } from "next/headers";

export async function POST(request: Request) {
  if (!adminConfigured()) {
    return Response.json({ error: "Admin is not configured." }, { status: 503 });
  }
  const body = await request.json();
  const password = String(body.password || "");
  if (!passwordsMatch(password, process.env.ADMIN_PASSWORD || "")) {
    return Response.json({ error: "Incorrect password." }, { status: 401 });
  }
  const jar = await cookies();
  jar.set(adminCookieName(), createAdminSessionValue(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return Response.json({ ok: true });
}
