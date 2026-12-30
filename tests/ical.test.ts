import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { exportIcal, parseIcal, IcalError } from "@/lib/ical";

const fixture = (name: string) =>
  readFileSync(path.join(__dirname, "fixtures", name), "utf8");

describe("parseIcal", () => {
  it("parses Airbnb all-day stays with exclusive end dates", () => {
    const parsed = parseIcal(fixture("airbnb.ics"));
    expect(parsed.events).toHaveLength(3);
    expect(parsed.events[0]).toMatchObject({
      startDate: "2026-03-10",
      endDate: "2026-03-15",
    });
    expect(parsed.events[1]).toMatchObject({
      startDate: "2026-03-28",
      endDate: "2026-04-02",
    });
    expect(parsed.events[2]).toMatchObject({
      startDate: "2026-05-01",
      endDate: "2026-05-04",
    });
  });

  it("treats an empty but valid Vrbo feed as available", () => {
    const parsed = parseIcal(fixture("vrbo-empty.ics"));
    expect(parsed.events).toEqual([]);
  });

  it("parses Vrbo all-day and timed stays in Israel time", () => {
    const parsed = parseIcal(fixture("vrbo.ics"));
    expect(parsed.events[0]).toMatchObject({
      startDate: "2026-03-14",
      endDate: "2026-03-18",
    });
    expect(parsed.events[1].startDate).toBe("2026-06-10");
    expect(parsed.events[1].endDate >= "2026-06-13").toBe(true);
  });

  it("rejects HTML or truncated feeds", () => {
    expect(() => parseIcal(fixture("invalid.html"))).toThrow(IcalError);
    expect(() => parseIcal("BEGIN:VCALENDAR\nVERSION:2.0")).toThrow(IcalError);
  });
});

describe("exportIcal", () => {
  it("emits all-day exclusive events Airbnb and Vrbo can import", () => {
    const ics = exportIcal(
      [
        {
          uid: "direct-1@yeminmoshevilla.com",
          startDate: "2026-07-10",
          endDate: "2026-07-14",
        },
      ],
      new Date("2026-07-01T12:00:00Z"),
    );
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("DTSTART;VALUE=DATE:20260710");
    expect(ics).toContain("DTEND;VALUE=DATE:20260714");
    expect(ics).toContain("SUMMARY:Reserved");
    expect(ics).toContain("\r\n");
    expect(ics).not.toMatch(/guest|@gmail|phone/i);
    const parsed = parseIcal(ics);
    expect(parsed.events[0]).toMatchObject({
      startDate: "2026-07-10",
      endDate: "2026-07-14",
    });
  });
});
