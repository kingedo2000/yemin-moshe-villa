"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { Photo } from "@/lib/photos";

export function Gallery({ photos }: { photos: Photo[] }) {
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    if (active === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
      if (event.key === "ArrowRight") {
        setActive((index) => (index === null ? 0 : (index + 1) % photos.length));
      }
      if (event.key === "ArrowLeft") {
        setActive((index) =>
          index === null ? 0 : (index - 1 + photos.length) % photos.length,
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, photos.length]);

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((photo, index) => (
          <button
            key={photo.id}
            type="button"
            className="group overflow-hidden rounded-2xl bg-cream text-left"
            onClick={() => setActive(index)}
          >
            <span className="relative block aspect-[4/3]">
              <Image
                src={photo.thumb}
                alt={photo.alt}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover transition duration-500 group-hover:scale-[1.03]"
              />
            </span>
            <span className="block px-4 py-3 text-sm text-muted">{photo.caption}</span>
          </button>
        ))}
      </div>
      {active !== null ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={photos[active].caption}
        >
          <button
            type="button"
            className="absolute right-4 top-4 rounded-full bg-paper px-3 py-1 text-sm"
            onClick={() => setActive(null)}
          >
            Close
          </button>
          <button
            type="button"
            className="absolute left-4 rounded-full bg-paper px-3 py-2"
            onClick={() =>
              setActive((index) =>
                index === null ? 0 : (index - 1 + photos.length) % photos.length,
              )
            }
            aria-label="Previous photo"
          >
            ‹
          </button>
          <figure className="max-h-[85vh] max-w-5xl">
            <Image
              src={photos[active].src}
              alt={photos[active].alt}
              width={photos[active].width}
              height={photos[active].height}
              className="max-h-[75vh] w-auto rounded-lg object-contain"
            />
            <figcaption className="mt-3 text-center text-sm text-cream">
              {photos[active].caption}
            </figcaption>
          </figure>
          <button
            type="button"
            className="absolute right-4 rounded-full bg-paper px-3 py-2"
            onClick={() =>
              setActive((index) =>
                index === null ? 0 : (index + 1) % photos.length,
              )
            }
            aria-label="Next photo"
          >
            ›
          </button>
        </div>
      ) : null}
    </>
  );
}
