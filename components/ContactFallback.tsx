import { CONTACT, LISTINGS } from "@/lib/site";

export function ContactFallback({ reason }: { reason?: string | null }) {
  return (
    <div className="rounded-3xl border border-line bg-cream p-6">
      <h2 className="font-serif text-3xl">Contact the host to book</h2>
      <p className="mt-3 text-muted">
        {reason ||
          "Online booking is not available on this deployment yet. Reach the host directly and we will help with dates."}
      </p>
      <div className="mt-5 flex flex-col gap-2 text-sm">
        <a className="underline" href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer">
          WhatsApp {CONTACT.phoneDisplay}
        </a>
        <a className="underline" href={`mailto:${CONTACT.email}`}>
          {CONTACT.email}
        </a>
        <a className="underline" href={`tel:${CONTACT.phoneTel}`}>
          Call {CONTACT.phoneDisplay}
        </a>
      </div>
      <p className="mt-5 text-sm text-muted">
        You can also book through{" "}
        <a className="underline" href={LISTINGS.airbnb} target="_blank" rel="noopener noreferrer">
          Airbnb
        </a>{" "}
        or{" "}
        <a className="underline" href={LISTINGS.vrbo} target="_blank" rel="noopener noreferrer">
          Vrbo
        </a>
        .
      </p>
    </div>
  );
}
