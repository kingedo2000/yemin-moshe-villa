import type { Metadata } from "next";
import { BookingForm } from "@/components/BookingForm";

export const metadata: Metadata = {
  title: "Book",
  description: "Check availability and request a direct stay at Yemin Moshe Villa.",
  alternates: { canonical: "/book" },
};

export default function BookPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-16">
      <h1 className="font-serif text-5xl">Request a stay</h1>
      <p className="mt-4 max-w-2xl text-muted">
        Choose dates and guests to see an itemized price. Direct requests are
        reviewed by the host. Payment is collected after approval unless instant
        booking is enabled.
      </p>
      <div className="mt-10">
        <BookingForm />
      </div>
    </div>
  );
}
