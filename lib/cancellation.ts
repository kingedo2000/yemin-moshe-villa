import { nightsBetween } from "./dates";
import { DEFAULT_CANCELLATION } from "./site";

export type CancellationPolicy = {
  fullRefundDays: number;
  partialRefundDays: number;
  partialRefundPercent: number;
};

export function defaultCancellationPolicy(): CancellationPolicy {
  return { ...DEFAULT_CANCELLATION };
}

export function refundPercentForCancellation(
  checkIn: string,
  cancelledOn: string,
  policy: CancellationPolicy = defaultCancellationPolicy(),
): number {
  const daysBefore = nightsBetween(cancelledOn, checkIn);
  if (daysBefore >= policy.fullRefundDays) return 100;
  if (daysBefore >= policy.partialRefundDays) return policy.partialRefundPercent;
  return 0;
}

export function refundAmountUsd(
  totalUsd: number,
  checkIn: string,
  cancelledOn: string,
  policy?: CancellationPolicy,
): number {
  const percent = refundPercentForCancellation(checkIn, cancelledOn, policy);
  return Math.round(totalUsd * percent) / 100;
}
