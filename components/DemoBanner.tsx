import { bookingMode } from "@/lib/runtime";

export function DemoBanner() {
  if (bookingMode() !== "demo") return null;
  return (
    <div className="bg-bronze px-4 py-2 text-center text-sm text-white">
      Demo mode is on for this preview. Sample availability is shown, and no
      real booking, payment, or email is created.
    </div>
  );
}
