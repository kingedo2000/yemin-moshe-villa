import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Neighborhood",
  description:
    "Yemin Moshe is a historic Jerusalem neighborhood beside the Old City walls, Mamilla, and the Montefiore windmill.",
  alternates: { canonical: "/neighborhood" },
};

export default function NeighborhoodPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-16">
      <p className="text-sm uppercase tracking-[0.24em] text-bronze">Location</p>
      <h1 className="mt-3 font-serif text-5xl">Yemin Moshe</h1>
      <p className="mt-5 max-w-3xl leading-7 text-muted">
        The villa sits in Yemin Moshe, on the cobblestone streets next to
        David&apos;s Village and Mamilla, about a five-minute walk from the Old
        City walls. The exact street address is shared after a booking is
        confirmed.
      </p>
      <div className="relative mt-10 min-h-[420px] overflow-hidden rounded-3xl">
        <Image
          src="/photos/26.webp"
          alt="View from the property toward the Old City walls and gardens"
          fill
          sizes="100vw"
          className="object-cover"
        />
      </div>
      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <p className="leading-7 text-muted">
          Yemin Moshe was founded in the late nineteenth century by the
          Montefiore Welfare Fund. It remains largely pedestrian, with stone
          houses, gardens, and the Montefiore windmill, and a village atmosphere
          close to Jaffa Gate, Mamilla, and the King David Hotel.
        </p>
        <p className="leading-7 text-muted">
          The neighborhood is popular with photographers and people walking the
          lanes, so expect some daytime foot traffic. You may also meet the
          neighborhood cats. Please do not feed them, and keep ground-floor
          doors and windows closed at night.
        </p>
      </div>
      <div className="mt-10 rounded-3xl border border-line bg-cream p-6">
        <h2 className="font-serif text-3xl">Approximate location</h2>
        <p className="mt-3 text-muted">
          Yemin Moshe, Jerusalem, Israel. Map pin and street address are not
          published on this site.
        </p>
        <iframe
          title="Approximate neighborhood map of Yemin Moshe, Jerusalem"
          className="mt-5 h-80 w-full rounded-2xl border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          src="https://www.openstreetmap.org/export/embed.html?bbox=35.221%2C31.768%2C35.232%2C31.776&amp;layer=mapnik&amp;marker=31.772%2C35.226"
        />
      </div>
    </div>
  );
}
