import { exportIcal } from "@/lib/ical";
import { getStore } from "@/lib/store";
import { tokensMatch } from "@/lib/tokens";

export async function GET(request: Request) {
  const expected = process.env.ICAL_EXPORT_TOKEN?.trim();
  const token = new URL(request.url).searchParams.get("token") || "";
  if (!expected || !tokensMatch(token, expected)) {
    return new Response("Not found", { status: 404 });
  }
  const store = getStore();
  if (!store) {
    return new Response("Calendar export is not configured.", { status: 503 });
  }
  const [holds, blocks] = await Promise.all([store.holds(), store.listBlocks()]);
  const ics = exportIcal([
    ...holds.map((hold) => ({
      uid: `direct-${hold.id}@yeminmoshevilla.com`,
      startDate: hold.startDate,
      endDate: hold.endDate,
    })),
    ...blocks.map((block) => ({
      uid: `block-${block.id}@yeminmoshevilla.com`,
      startDate: block.startDate,
      endDate: block.endDate,
    })),
  ]);
  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": "attachment; filename=yemin-moshe-villa.ics",
      "Cache-Control": "no-store",
    },
  });
}
