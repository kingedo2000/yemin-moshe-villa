import type { Metadata } from "next";
import { connection } from "next/server";
import { Cormorant_Garamond, Outfit } from "next/font/google";
import { Analytics } from "@/components/Analytics";
import { DemoBanner } from "@/components/DemoBanner";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Yemin Moshe Villa | Private Designer House in Jerusalem",
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Entire private villa in Yemin Moshe, Jerusalem. 4 bedrooms, 3,000+ sq ft, rooftop Old City views, kosher kitchen, and a private backyard.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Yemin Moshe Villa | Private Designer House in Jerusalem",
    description:
      "A true private villa in historic Yemin Moshe, a short walk from the Old City walls.",
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [{ url: "/og.webp", width: 1920, height: 1280 }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Yemin Moshe Villa",
    description:
      "Private designer villa in Yemin Moshe, Jerusalem, with Old City views.",
    images: ["/og.webp"],
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  await connection();
  return (
    <html lang="en" className={`${outfit.variable} ${cormorant.variable} h-full`}>
      <body className="flex min-h-full flex-col antialiased">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <DemoBanner />
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
