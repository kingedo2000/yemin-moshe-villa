import { addDays, isIsoDate, jerusalemDateFromInstant } from "./dates";

export type CalendarEvent = {
  uid: string;
  startDate: string;
  endDate: string;
  summary: string;
};

export type ParsedCalendar = {
  events: CalendarEvent[];
};

export class IcalError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "IcalError";
  }
}

function unfold(ics: string): string {
  return ics.replace(/\r\n[ \t]/g, "").replace(/\n[ \t]/g, "");
}

function parseIcsDate(
  rawValue: string,
  params: string,
): { date: string; allDay: boolean } {
  const value = rawValue.trim();
  const isDateValue =
    /(?:^|;)VALUE=DATE(?:;|$)/i.test(params) || /^\d{8}$/.test(value);

  if (isDateValue) {
    const compact = value.replace(/-/g, "").slice(0, 8);
    if (!/^\d{8}$/.test(compact)) {
      throw new IcalError(`Invalid all-day date: ${rawValue}`);
    }
    const iso = `${compact.slice(0, 4)}-${compact.slice(4, 6)}-${compact.slice(6, 8)}`;
    if (!isIsoDate(iso)) {
      throw new IcalError(`Invalid all-day date: ${rawValue}`);
    }
    return { date: iso, allDay: true };
  }

  const match = value.match(
    /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z)?$/,
  );
  if (!match) {
    throw new IcalError(`Invalid date-time: ${rawValue}`);
  }
  const [, y, m, d, hh, mm, ss, zulu] = match;
  const isoLocal = `${y}-${m}-${d}T${hh}:${mm}:${ss}${zulu ? "Z" : ""}`;
  if (!zulu) {
    const iso = `${y}-${m}-${d}`;
    if (!isIsoDate(iso)) {
      throw new IcalError(`Invalid date-time: ${rawValue}`);
    }
    return { date: iso, allDay: false };
  }
  const instant = new Date(isoLocal);
  if (Number.isNaN(instant.getTime())) {
    throw new IcalError(`Invalid date-time: ${rawValue}`);
  }
  return { date: jerusalemDateFromInstant(instant), allDay: false };
}

function propertyMap(block: string): Map<string, { params: string; value: string }> {
  const map = new Map<string, { params: string; value: string }>();
  for (const line of block.split(/\r?\n/)) {
    if (!line || line.startsWith("BEGIN:") || line.startsWith("END:")) continue;
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    const left = line.slice(0, colon);
    const value = line.slice(colon + 1);
    const [name, ...paramParts] = left.split(";");
    map.set(name.toUpperCase(), {
      params: paramParts.join(";"),
      value,
    });
  }
  return map;
}

export function parseIcal(ics: string): ParsedCalendar {
  if (!ics || typeof ics !== "string") {
    throw new IcalError("Calendar feed was empty.");
  }
  const text = unfold(ics).trim();
  if (!/BEGIN:VCALENDAR/i.test(text) || !/END:VCALENDAR/i.test(text)) {
    throw new IcalError("Feed is not a valid iCalendar document.");
  }

  const events: CalendarEvent[] = [];
  const blocks = text.split(/BEGIN:VEVENT/i).slice(1);
  for (const raw of blocks) {
    const block = raw.split(/END:VEVENT/i)[0] ?? "";
    const props = propertyMap(block);
    const startProp = props.get("DTSTART");
    if (!startProp) {
      throw new IcalError("A calendar event is missing DTSTART.");
    }
    const start = parseIcsDate(startProp.value, startProp.params);
    const endProp = props.get("DTEND");
    let endDate: string;
    if (endProp) {
      const end = parseIcsDate(endProp.value, endProp.params);
      endDate = end.date;
      if (!end.allDay && end.date === start.date) {
        endDate = addDays(start.date, 1);
      }
    } else {
      endDate = addDays(start.date, 1);
    }
    if (endDate <= start.date) {
      endDate = addDays(start.date, 1);
    }
    const uid = props.get("UID")?.value?.trim() || `${start.date}-${endDate}-${events.length}`;
    const summary = props.get("SUMMARY")?.value?.trim() || "Reserved";
    events.push({
      uid,
      startDate: start.date,
      endDate,
      summary,
    });
  }

  return { events };
}

function icsDate(iso: string): string {
  return iso.replace(/-/g, "");
}

function stamp(now = new Date()): string {
  return now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export function exportIcal(
  events: Array<{ uid: string; startDate: string; endDate: string }>,
  now = new Date(),
): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Yemin Moshe Villa//Direct Booking Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];
  const dtstamp = stamp(now);
  for (const event of events) {
    lines.push(
      "BEGIN:VEVENT",
      `DTSTAMP:${dtstamp}`,
      `UID:${event.uid}`,
      `DTSTART;VALUE=DATE:${icsDate(event.startDate)}`,
      `DTEND;VALUE=DATE:${icsDate(event.endDate)}`,
      "SUMMARY:Reserved",
      "TRANSP:OPAQUE",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return `${lines.join("\r\n")}\r\n`;
}

export function exportContainsGuestDetails(ics: string): boolean {
  return /@|guest|phone|email|\+\d{6,}/i.test(
    ics
      .split(/\r?\n/)
      .filter((line) => line.startsWith("SUMMARY:") || line.startsWith("DESCRIPTION:"))
      .join("\n"),
  );
}
