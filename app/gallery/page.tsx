import type { Metadata } from "next";
import { Gallery } from "@/components/Gallery";
import { PHOTOS } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Photographs of Yemin Moshe Villa, including the rooftop, interiors, and backyard.",
  alternates: { canonical: "/gallery" },
};

export default function GalleryPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-16">
      <h1 className="font-serif text-5xl">Gallery</h1>
      <p className="mt-4 max-w-2xl text-muted">
        Photographs of the villa. Select any image to open the lightbox.
      </p>
      <div className="mt-10">
        <Gallery photos={PHOTOS} />
      </div>
    </div>
  );
}
