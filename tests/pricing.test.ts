import { describe, expect, it } from "vitest";
import { quoteStay, PricingError } from "@/lib/pricing";
import { refundPercentForCancellation } from "@/lib/cancellation";

describe("quoteStay", () => {
  it("prices a 3-night stay for 4 guests with cleaning and no tax", () => {
    const quote = quoteStay({
      checkIn: "2026-04-10",
      checkOut: "2026-04-13",
      guests: 4,
    });
    expect(quote.nights).toBe(3);
    expect(quote.accommodationUsd).toBe(1148 * 3);
    expect(quote.extraGuestTotalUsd).toBe(0);
    expect(quote.cleaningUsd).toBe(200);
    expect(quote.discountUsd).toBe(0);
    expect(quote.taxUsd).toBe(0);
    expect(quote.totalUsd).toBe(1148 * 3 + 200);
  });

  it("adds $36 per extra guest per night after 4 guests", () => {
    const quote = quoteStay({
      checkIn: "2026-04-10",
      checkOut: "2026-04-13",
      guests: 6,
    });
    expect(quote.extraGuestTotalUsd).toBe(36 * 2 * 3);
    expect(quote.totalUsd).toBe(1148 * 3 + 36 * 2 * 3 + 200);
  });

  it("applies 5% off 7+ nights and 15% off 28+ nights to the stay subtotal", () => {
    const weekly = quoteStay({
      checkIn: "2026-05-01",
      checkOut: "2026-05-08",
      guests: 4,
    });
    expect(weekly.discountPercent).toBe(5);
    expect(weekly.discountUsd).toBe(Math.round(1148 * 7 * 0.05 * 100) / 100);
    expect(weekly.totalUsd).toBe(1148 * 7 - weekly.discountUsd + 200);

    const monthly = quoteStay({
      checkIn: "2026-05-01",
      checkOut: "2026-05-29",
      guests: 5,
    });
    const subtotal = 1148 * 28 + 36 * 28;
    expect(monthly.discountPercent).toBe(15);
    expect(monthly.discountUsd).toBe(Math.round(subtotal * 0.15 * 100) / 100);
  });

  it("uses date-specific nightly rates and minimum stays", () => {
    const quote = quoteStay({
      checkIn: "2026-09-20",
      checkOut: "2026-09-24",
      guests: 4,
      overrides: [
        {
          startDate: "2026-09-22",
          endDate: "2026-09-25",
          nightlyUsd: 1500,
          minNights: 4,
        },
      ],
    });
    expect(quote.nightLines.map((line) => line.nightlyUsd)).toEqual([
      1148, 1148, 1500, 1500,
    ]);
    expect(quote.minNights).toBe(4);
  });

  it("rejects stays under the minimum, over max guests, or inverted dates", () => {
    expect(() =>
      quoteStay({ checkIn: "2026-04-10", checkOut: "2026-04-12", guests: 2 }),
    ).toThrow(PricingError);
    expect(() =>
      quoteStay({ checkIn: "2026-04-10", checkOut: "2026-04-14", guests: 13 }),
    ).toThrow(/12 guests/);
    expect(() =>
      quoteStay({ checkIn: "2026-04-10", checkOut: "2026-04-10", guests: 2 }),
    ).toThrow(/after check-in/);
  });
});

describe("cancellation", () => {
  it("follows the starting 30 / 7 day policy", () => {
    expect(refundPercentForCancellation("2026-06-30", "2026-05-31")).toBe(100);
    expect(refundPercentForCancellation("2026-06-30", "2026-06-10")).toBe(50);
    expect(refundPercentForCancellation("2026-06-30", "2026-06-24")).toBe(0);
  });
});
