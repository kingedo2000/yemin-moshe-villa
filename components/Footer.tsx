import Link from "next/link";
import { CONTACT, LISTINGS, SITE_NAME } from "@/lib/site";

export function Footer() {
  return (
    <footer className="mt-auto bg-deep text-cream">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-3">
        <div>
          <p className="font-serif text-2xl">{SITE_NAME}</p>
          <p className="mt-3 max-w-sm text-sm leading-6 text-cream/80">
            A private designer villa in Yemin Moshe, Jerusalem. Approximate
            neighborhood location only.
          </p>
        </div>
        <div className="text-sm leading-7">
          <p>
            <a href={`tel:${CONTACT.phoneTel}`}>{CONTACT.phoneDisplay}</a>
          </p>
          <p>
            <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          </p>
          <p>
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          </p>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <Link href="/cancellation">Cancellation policy</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <a href={LISTINGS.airbnb} target="_blank" rel="noopener noreferrer">
            Airbnb listing
          </a>
          <a href={LISTINGS.vrbo} target="_blank" rel="noopener noreferrer">
            Vrbo listing
          </a>
        </div>
      </div>
    </footer>
  );
}
