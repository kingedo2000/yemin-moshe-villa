import { eachNight, isIsoDate, nightsBetween } from "./dates";
import { DEFAULT_RATES } from "./site";

export type RateSettings = {
  nightlyUsd: number;
  cleaningUsd: number;
  extraGuestUsd: number;
  extraGuestAfter: number;
  minNights: number;
  advanceNoticeDays: number;
  weeklyDiscountPercent: number;
  monthlyDiscountPercent: number;
  maxGuests: number;
  taxPercent: number;
};

export type RateOverride = {
  id?: string;
  name?: string;
  startDate: string;
  endDate: string;
  nightlyUsd?: number | null;
  minNights?: number | null;
};

export type QuoteInput = {
  checkIn: string;
  checkOut: string;
  guests: number;
  settings?: RateSettings;
  overrides?: RateOverride[];
};

export type NightLine = {
  date: string;
  nightlyUsd: number;
  extraGuestUsd: number;
};

export type Quote = {
  checkIn: string;
  checkOut: string;
  guests: number;
  nights: number;
  minNights: number;
  nightLines: NightLine[];
  accommodationUsd: number;
  extraGuestTotalUsd: number;
  discountPercent: number;
  discountUsd: number;
  cleaningUsd: number;
  taxUsd: number;
  totalUsd: number;
};

export class PricingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PricingError";
  }
}

export function defaultRateSettings(): RateSettings {
  return { ...DEFAULT_RATES };
}

function money(value: number): number {
  return Math.round(value * 100) / 100;
}

function overrideForNight(
  date: string,
  overrides: RateOverride[],
): RateOverride | undefined {
  return overrides.find(
    (rule) => date >= rule.startDate && date < rule.endDate,
  );
}

export function minNightsForStay(
  checkIn: string,
  checkOut: string,
  settings: RateSettings,
  overrides: RateOverride[] = [],
): number {
  let minNights = settings.minNights;
  for (const night of eachNight(checkIn, checkOut)) {
    const rule = overrideForNight(night, overrides);
    if (rule?.minNights && rule.minNights > minNights) {
      minNights = rule.minNights;
    }
  }
  return minNights;
}

export function quoteStay(input: QuoteInput): Quote {
  const settings = input.settings ?? defaultRateSettings();
  const overrides = input.overrides ?? [];

  if (!isIsoDate(input.checkIn) || !isIsoDate(input.checkOut)) {
    throw new PricingError("Check-in and check-out must be valid dates.");
  }
  if (input.checkOut <= input.checkIn) {
    throw new PricingError("Check-out must be after check-in.");
  }
  if (!Number.isInteger(input.guests) || input.guests < 1) {
    throw new PricingError("Guest count must be a positive whole number.");
  }
  if (input.guests > settings.maxGuests) {
    throw new PricingError(`This villa sleeps up to ${settings.maxGuests} guests.`);
  }

  const nights = nightsBetween(input.checkIn, input.checkOut);
  const minNights = minNightsForStay(
    input.checkIn,
    input.checkOut,
    settings,
    overrides,
  );
  if (nights < minNights) {
    throw new PricingError(`A minimum stay of ${minNights} nights applies.`);
  }

  const extraGuests = Math.max(0, input.guests - settings.extraGuestAfter);
  const nightLines: NightLine[] = eachNight(input.checkIn, input.checkOut).map(
    (date) => {
      const rule = overrideForNight(date, overrides);
      const nightlyUsd = rule?.nightlyUsd ?? settings.nightlyUsd;
      return {
        date,
        nightlyUsd,
        extraGuestUsd: extraGuests * settings.extraGuestUsd,
      };
    },
  );

  const accommodationUsd = money(
    nightLines.reduce((sum, line) => sum + line.nightlyUsd, 0),
  );
  const extraGuestTotalUsd = money(
    nightLines.reduce((sum, line) => sum + line.extraGuestUsd, 0),
  );
  const staySubtotal = accommodationUsd + extraGuestTotalUsd;

  let discountPercent = 0;
  if (nights >= 28) discountPercent = settings.monthlyDiscountPercent;
  else if (nights >= 7) discountPercent = settings.weeklyDiscountPercent;

  const discountUsd = money(staySubtotal * (discountPercent / 100));
  const cleaningUsd = money(settings.cleaningUsd);
  const taxable = staySubtotal - discountUsd + cleaningUsd;
  const taxUsd = money(taxable * (settings.taxPercent / 100));
  const totalUsd = money(taxable + taxUsd);

  return {
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    guests: input.guests,
    nights,
    minNights,
    nightLines,
    accommodationUsd,
    extraGuestTotalUsd,
    discountPercent,
    discountUsd,
    cleaningUsd,
    taxUsd,
    totalUsd,
  };
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}
