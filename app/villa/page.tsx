import type { Metadata } from "next";
import Image from "next/image";
import { AMENITY_GROUPS, SLEEPING } from "@/lib/content";

export const metadata: Metadata = {
  title: "The villa",
  description:
    "Sleeping arrangements and amenities at Yemin Moshe Villa: 4 bedrooms, 9 beds, kosher kitchen, rooftop, and Mamad.",
  alternates: { canonical: "/villa" },
};

export default function VillaPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-16">
      <p className="text-sm uppercase tracking-[0.24em] text-bronze">The villa</p>
      <h1 className="mt-3 font-serif text-5xl">Rooms, beds, and amenities</h1>
      <p className="mt-5 max-w-3xl leading-7 text-muted">
        Entire villa for up to 12 guests, with 4 bedrooms, 9 beds, and 4
        bathrooms across 3,000+ sq ft. Check-in is 4:00 PM and checkout is
        11:00 AM Israel time. A co-host on the ground in Jerusalem is available
        during the stay. Daily maid service can be arranged for an extra fee.
      </p>

      <div className="relative mt-10 min-h-[420px] overflow-hidden rounded-3xl">
        <Image
          src="/photos/13.webp"
          alt="Master bedroom with a king bed and arched windows"
          fill
          sizes="100vw"
          className="object-cover"
        />
      </div>

      <section className="mt-16">
        <h2 className="font-serif text-4xl">Sleeping arrangements</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {SLEEPING.map((room) => (
            <article key={room.room} className="rounded-2xl border border-line bg-cream p-5">
              <h3 className="font-serif text-2xl">{room.room}</h3>
              <p className="mt-2 text-muted">{room.beds}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <h2 className="font-serif text-4xl">Amenities</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {AMENITY_GROUPS.map((group) => (
            <article key={group.title}>
              <h3 className="font-serif text-2xl">{group.title}</h3>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-muted">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
