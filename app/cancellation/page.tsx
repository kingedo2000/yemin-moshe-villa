import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cancellation policy",
  description: "Starting cancellation policy for direct bookings at Yemin Moshe Villa.",
  alternates: { canonical: "/cancellation" },
};

export default function CancellationPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <h1 className="font-serif text-5xl">Cancellation policy</h1>
      <p className="mt-5 leading-7 text-muted">
        These starting terms apply to direct bookings made on this website. The
        host may update the policy; the terms shown at the time of booking
        control that stay.
      </p>
      <ul className="mt-8 list-disc space-y-3 pl-5 leading-7 text-muted">
        <li>Full refund if cancelled 30 or more days before check-in.</li>
        <li>50% refund if cancelled 7 to 30 days before check-in.</li>
        <li>No refund if cancelled fewer than 7 days before check-in.</li>
      </ul>
      <p className="mt-6 text-muted">
        Days are counted in Israel time. Airbnb and Vrbo bookings follow the
        cancellation policy on those platforms.
      </p>
    </div>
  );
}
