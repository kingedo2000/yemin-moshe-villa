import Image from "next/image";
import Link from "next/link";
import { Gallery } from "@/components/Gallery";
import { HERO_PHOTO, PHOTOS } from "@/lib/photos";
import { CONTACT, LISTINGS } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";

export default function HomePage() {
  return (
    <>
      <JsonLd />
      <section className="relative min-h-[88vh]">
        <Image
          src={HERO_PHOTO.src}
          alt={HERO_PHOTO.alt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/25 to-ink/10" />
        <div className="relative mx-auto flex min-h-[88vh] max-w-6xl flex-col justify-end px-5 pb-16 text-paper">
          <p className="text-sm uppercase tracking-[0.28em]">Yemin Moshe, Jerusalem</p>
          <h1 className="mt-4 max-w-3xl font-serif text-5xl leading-tight md:text-7xl">
            A private villa above the Old City
          </h1>
          <p className="mt-5 max-w-xl text-lg text-paper/90">
            Entire designer house, 3,000+ sq ft, four bedrooms, rooftop views,
            and a quiet cobblestone neighborhood five minutes from the Old City
            walls.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/book" className="rounded-full bg-paper px-5 py-3 text-ink">
              Check availability
            </Link>
            <Link href="/gallery" className="rounded-full border border-paper/70 px-5 py-3">
              View the gallery
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-2">
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-bronze">The house</p>
          <h2 className="mt-3 font-serif text-4xl">Not an apartment. A whole villa.</h2>
          <p className="mt-5 leading-7 text-muted">
            Wake up to panoramic Old City views from the private rooftop deck.
            The newly renovated villa was designed by an award-winning designer
            and includes two living rooms, a Jerusalem stone dining room, a
            kosher kitchen, a private kosher sukkah, and a Mamad safe room.
          </p>
          <dl className="mt-8 grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-muted">Guests</dt>
              <dd className="font-serif text-3xl">12</dd>
            </div>
            <div>
              <dt className="text-muted">Bedrooms</dt>
              <dd className="font-serif text-3xl">4</dd>
            </div>
            <div>
              <dt className="text-muted">Beds</dt>
              <dd className="font-serif text-3xl">9</dd>
            </div>
            <div>
              <dt className="text-muted">Bathrooms</dt>
              <dd className="font-serif text-3xl">4</dd>
            </div>
          </dl>
        </div>
        <div className="relative min-h-[420px] overflow-hidden rounded-3xl">
          <Image
            src="/photos/01.webp"
            alt="Jerusalem stone dining room with a long wooden table and skylight"
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </section>

      <section className="bg-cream py-20">
        <div className="mx-auto max-w-6xl px-5">
          <div className="mb-8 flex items-end justify-between gap-4">
            <h2 className="font-serif text-4xl">Inside the villa</h2>
            <Link href="/gallery" className="text-sm underline">
              All photographs
            </Link>
          </div>
          <Gallery photos={PHOTOS.slice(0, 6)} />
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-2">
        <div className="relative min-h-[380px] overflow-hidden rounded-3xl">
          <Image
            src="/photos/11.webp"
            alt="Covered backyard with outdoor kitchen, dining table, and hanging chair"
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-bronze">Stay</p>
          <h2 className="mt-3 font-serif text-4xl">Request dates directly</h2>
          <p className="mt-5 leading-7 text-muted">
            Choose dates on the live calendar, review an itemized price, and
            send a request. The host confirms availability against Airbnb and
            Vrbo before approving. Airbnb and Vrbo remain available if you
            prefer those platforms.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/book" className="rounded-full bg-ink px-5 py-3 text-paper">
              Open the calendar
            </Link>
            <a
              href={CONTACT.whatsapp}
              className="rounded-full border border-line px-5 py-3"
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp the host
            </a>
          </div>
          <p className="mt-6 text-sm text-muted">
            Also listed on{" "}
            <a className="underline" href={LISTINGS.airbnb}>
              Airbnb
            </a>{" "}
            and{" "}
            <a className="underline" href={LISTINGS.vrbo}>
              Vrbo
            </a>
            .
          </p>
        </div>
      </section>
    </>
  );
}
