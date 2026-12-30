"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { formatUsd } from "@/lib/pricing";
import { ContactFallback } from "./ContactFallback";

type Availability = {
  healthy: boolean;
  failClosedReason: string | null;
  unavailableNights: string[];
  minNights: number;
  maxGuests: number;
  advanceNoticeDays: number;
  today: string;
  earliestCheckIn: string;
  mode: "demo" | "live" | "unconfigured";
};

type Quote = {
  nights: number;
  accommodationUsd: number;
  extraGuestTotalUsd: number;
  discountPercent: number;
  discountUsd: number;
  cleaningUsd: number;
  taxUsd: number;
  totalUsd: number;
};

function monthDays(year: number, month: number): string[] {
  const days: string[] = [];
  const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  for (let day = 1; day <= last; day += 1) {
    days.push(
      `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    );
  }
  return days;
}

export function BookingForm() {
  const today = useMemo(() => new Date(), []);
  const [cursor, setCursor] = useState({
    year: today.getUTCFullYear(),
    month: today.getUTCMonth(),
  });
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [checkIn, setCheckIn] = useState<string | null>(null);
  const [checkOut, setCheckOut] = useState<string | null>(null);
  const [guests, setGuests] = useState(4);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [startedAt] = useState(() => Date.now());
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/availability")
      .then((res) => res.json())
      .then(setAvailability)
      .catch(() =>
        setAvailability({
          healthy: false,
          failClosedReason: "Availability could not be loaded.",
          unavailableNights: [],
          minNights: 3,
          maxGuests: 12,
          advanceNoticeDays: 1,
          today: "",
          earliestCheckIn: "",
          mode: "unconfigured",
        }),
      );
  }, []);

  useEffect(() => {
    if (!checkIn || !checkOut) return;
    let cancelled = false;
    fetch("/api/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ checkIn, checkOut, guests }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not price this stay.");
        if (!cancelled) {
          setQuote(data.quote);
          setError(null);
        }
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setQuote(null);
          setError(err.message);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [checkIn, checkOut, guests]);

  if (!availability) {
    return <p className="text-muted">Loading availability…</p>;
  }

  if (availability.mode === "unconfigured" || !availability.healthy) {
    return <ContactFallback reason={availability.failClosedReason} />;
  }

  const unavailable = new Set(availability.unavailableNights);
  const days = monthDays(cursor.year, cursor.month);
  const firstWeekday = new Date(Date.UTC(cursor.year, cursor.month, 1)).getUTCDay();

  function nightsFree(start: string, end: string) {
    let cursor = start;
    while (cursor < end) {
      if (unavailable.has(cursor)) return false;
      const [y, m, d] = cursor.split("-").map(Number);
      const next = new Date(Date.UTC(y, m - 1, d + 1));
      cursor = next.toISOString().slice(0, 10);
    }
    return true;
  }

  function pick(day: string) {
    const earliest = availability?.earliestCheckIn || "";
    if (!checkIn || (checkIn && checkOut)) {
      if (unavailable.has(day) || (earliest && day < earliest)) return;
      setCheckIn(day);
      setCheckOut(null);
      return;
    }
    if (day <= checkIn) {
      if (unavailable.has(day) || (earliest && day < earliest)) return;
      setCheckIn(day);
      setCheckOut(null);
      return;
    }
    if (!nightsFree(checkIn, day)) return;
    setCheckOut(day);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    if (!checkIn || !checkOut) {
      setError("Choose check-in and check-out dates.");
      return;
    }
    setSubmitting(true);
    setError(null);
    const response = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        checkIn,
        checkOut,
        guests,
        name: formData.get("name"),
        email: formData.get("email"),
        phone: formData.get("phone"),
        message: formData.get("message"),
        company: formData.get("company"),
        startedAt,
      }),
    });
    const data = await response.json();
    setSubmitting(false);
    if (!response.ok) {
      setError(data.error || "The request could not be sent.");
      return;
    }
    if (data.checkoutUrl) {
      window.location.href = data.checkoutUrl;
      return;
    }
    setStatus(data.message);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="rounded-3xl border border-line bg-paper p-5">
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() =>
              setCursor((value) =>
                value.month === 0
                  ? { year: value.year - 1, month: 11 }
                  : { year: value.year, month: value.month - 1 },
              )
            }
          >
            Previous
          </button>
          <p className="font-serif text-2xl">
            {new Date(Date.UTC(cursor.year, cursor.month, 1)).toLocaleString("en-US", {
              month: "long",
              year: "numeric",
              timeZone: "UTC",
            })}
          </p>
          <button
            type="button"
            onClick={() =>
              setCursor((value) =>
                value.month === 11
                  ? { year: value.year + 1, month: 0 }
                  : { year: value.year, month: value.month + 1 },
              )
            }
          >
            Next
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((label) => (
            <span key={label}>{label}</span>
          ))}
          {Array.from({ length: firstWeekday }).map((_, index) => (
            <span key={`empty-${index}`} />
          ))}
          {days.map((day) => {
            const earliest = availability.earliestCheckIn;
            const tooSoon = Boolean(earliest && day < earliest);
            const blocked = unavailable.has(day) || tooSoon;
            const selected =
              day === checkIn ||
              day === checkOut ||
              (checkIn && checkOut && day > checkIn && day < checkOut);
            const checkoutCandidate =
              Boolean(checkIn && !checkOut && day > checkIn && nightsFree(checkIn, day));
            return (
              <button
                key={day}
                type="button"
                disabled={blocked && !checkoutCandidate}
                onClick={() => pick(day)}
                className={`rounded-lg py-2 text-sm ${
                  blocked && !checkoutCandidate
                    ? "cursor-not-allowed bg-line/60 text-muted line-through"
                    : selected
                      ? "bg-ink text-paper"
                      : "hover:bg-cream"
                }`}
              >
                {Number(day.slice(-2))}
              </button>
            );
          })}
        </div>
        <p className="mt-4 text-sm text-muted">
          Check-in 4:00 PM, checkout 11:00 AM Israel time. Minimum stay{" "}
          {availability.minNights} nights.
        </p>
      </div>

      <form onSubmit={onSubmit} className="rounded-3xl border border-line bg-cream p-5">
        {status ? (
          <p className="mb-4 rounded-2xl bg-paper px-4 py-3 text-sm">{status}</p>
        ) : null}
        <label className="block text-sm">
          Guests
          <select
            className="mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2"
            value={guests}
            onChange={(event) => setGuests(Number(event.target.value))}
          >
            {Array.from({ length: availability.maxGuests }, (_, index) => index + 1).map(
              (count) => (
                <option key={count} value={count}>
                  {count}
                </option>
              ),
            )}
          </select>
        </label>
        <p className="mt-4 text-sm text-muted">
          {checkIn && checkOut
            ? `${checkIn} → ${checkOut}`
            : "Select check-in, then check-out."}
        </p>
        {quote && checkIn && checkOut ? (
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt>
                {quote.nights} {quote.nights === 1 ? "night" : "nights"}
              </dt>
              <dd>{formatUsd(quote.accommodationUsd)}</dd>
            </div>
            {quote.extraGuestTotalUsd ? (
              <div className="flex justify-between">
                <dt>Extra guests</dt>
                <dd>{formatUsd(quote.extraGuestTotalUsd)}</dd>
              </div>
            ) : null}
            {quote.discountUsd ? (
              <div className="flex justify-between">
                <dt>{quote.discountPercent}% length-of-stay discount</dt>
                <dd>-{formatUsd(quote.discountUsd)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between">
              <dt>Cleaning</dt>
              <dd>{formatUsd(quote.cleaningUsd)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Tax</dt>
              <dd>{formatUsd(quote.taxUsd)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-2 font-medium">
              <dt>Total</dt>
              <dd>{formatUsd(quote.totalUsd)}</dd>
            </div>
          </dl>
        ) : null}
        <div className="mt-5 grid gap-3">
          <input className="rounded-xl border border-line bg-paper px-3 py-2" name="name" placeholder="Full name" required />
          <input className="rounded-xl border border-line bg-paper px-3 py-2" name="email" type="email" placeholder="Email" required />
          <input className="rounded-xl border border-line bg-paper px-3 py-2" name="phone" placeholder="Phone" />
          <textarea className="rounded-xl border border-line bg-paper px-3 py-2" name="message" placeholder="Message for the host" rows={3} />
          <input className="hidden" name="company" tabIndex={-1} autoComplete="off" />
        </div>
        {error ? <p className="mt-3 text-sm text-bronze-dark">{error}</p> : null}
        <button
          type="submit"
          disabled={submitting}
          className="mt-5 w-full rounded-full bg-ink px-4 py-3 text-paper disabled:opacity-60"
        >
          {submitting ? "Sending…" : "Request to book"}
        </button>
      </form>
    </div>
  );
}
