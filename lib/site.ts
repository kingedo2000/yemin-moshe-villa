export const SITE_URL = "https://www.yeminmoshevilla.com";
export const SITE_NAME = "Yemin Moshe Villa";
export const TIMEZONE = "Asia/Jerusalem";

export const CONTACT = {
  phoneDisplay: "+1.310.294.4333",
  phoneTel: "+13102944333",
  whatsapp: "https://wa.me/13102944333",
  email: "edocohen2000@gmail.com",
} as const;

export const LISTINGS = {
  airbnb: "https://www.airbnb.com/rooms/675963986514842198",
  vrbo: "https://www.vrbo.com/5628768",
} as const;

export const CHECK_IN_TIME = "16:00";
export const CHECK_OUT_TIME = "11:00";

export const DEFAULT_RATES = {
  nightlyUsd: 1148,
  cleaningUsd: 200,
  extraGuestUsd: 36,
  extraGuestAfter: 4,
  minNights: 3,
  advanceNoticeDays: 1,
  weeklyDiscountPercent: 5,
  monthlyDiscountPercent: 15,
  maxGuests: 12,
  taxPercent: 0,
} as const;

export const DEFAULT_CANCELLATION = {
  fullRefundDays: 30,
  partialRefundDays: 7,
  partialRefundPercent: 50,
} as const;
