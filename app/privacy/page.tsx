import type { Metadata } from "next";
import { CONTACT } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Privacy notice for Yemin Moshe Villa.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <h1 className="font-serif text-5xl">Privacy</h1>
      <div className="mt-6 space-y-4 leading-7 text-muted">
        <p>
          This site is operated for Yemin Moshe Villa. If you send a booking
          request, we collect your name, email, phone number, stay dates, guest
          count, and any message you include, so the host can review and manage
          the reservation.
        </p>
        <p>
          Payment details are handled by Stripe when online payment is enabled.
          This site does not store full card numbers. Calendar sync uses
          availability feeds from listing platforms and does not import guest
          names into the public calendar export.
        </p>
        <p>
          Optional analytics may be enabled by the host. We do not sell guest
          information. To ask about your data, email{" "}
          <a className="underline" href={`mailto:${CONTACT.email}`}>
            {CONTACT.email}
          </a>
          .
        </p>
      </div>
    </div>
  );
}
