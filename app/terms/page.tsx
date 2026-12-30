import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms for using the Yemin Moshe Villa website and requesting a stay.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <h1 className="font-serif text-5xl">Terms</h1>
      <div className="mt-6 space-y-4 leading-7 text-muted">
        <p>
          A request sent through this website is not a confirmed reservation
          until the host approves it and payment is received, unless instant
          booking is enabled for that stay.
        </p>
        <p>
          Rates, fees, minimum stays, and the cancellation policy are shown
          during booking and may change for future stays. House rules apply to
          every guest on the property.
        </p>
        <p>
          The published location is the Yemin Moshe neighborhood only. Arrival
          details are sent after confirmation.
        </p>
      </div>
    </div>
  );
}
