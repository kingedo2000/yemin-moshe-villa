import type { Metadata } from "next";
import { HOUSE_RULES } from "@/lib/content";

export const metadata: Metadata = {
  title: "House rules",
  description: "House rules for stays at Yemin Moshe Villa in Jerusalem.",
  alternates: { canonical: "/house-rules" },
};

export default function HouseRulesPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <h1 className="font-serif text-5xl">House rules</h1>
      <ul className="mt-8 list-disc space-y-3 pl-5 leading-7 text-muted">
        {HOUSE_RULES.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
    </div>
  );
}
