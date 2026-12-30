"use client";

import Link from "next/link";
import { useState } from "react";
import { SITE_NAME } from "@/lib/site";

const LINKS = [
  { href: "/villa", label: "The villa" },
  { href: "/gallery", label: "Gallery" },
  { href: "/neighborhood", label: "Neighborhood" },
  { href: "/house-rules", label: "House rules" },
  { href: "/book", label: "Book" },
];

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link href="/" className="font-serif text-2xl tracking-wide text-ink">
          {SITE_NAME}
        </Link>
        <nav className="hidden items-center gap-7 text-sm tracking-wide text-muted md:flex">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-ink">
              {link.label}
            </Link>
          ))}
          <Link
            href="/book"
            className="rounded-full bg-ink px-4 py-2 text-paper hover:bg-deep"
          >
            Request dates
          </Link>
        </nav>
        <button
          type="button"
          className="rounded-md border border-line px-3 py-2 text-sm md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          Menu
        </button>
      </div>
      {open ? (
        <nav id="mobile-nav" className="border-t border-line px-5 py-4 md:hidden">
          <ul className="flex flex-col gap-3 text-base">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} onClick={() => setOpen(false)}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
