"use client";

import { useState } from "react";

export function PayButton({ token }: { token: string }) {
  const [error, setError] = useState<string | null>(null);

  async function pay() {
    const response = await fetch(`/api/bookings/${token}/pay`, { method: "POST" });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Payment is not available yet.");
      return;
    }
    if (data.checkoutUrl) {
      window.location.href = data.checkoutUrl;
      return;
    }
    setError(data.message || "The host will send payment instructions.");
  }

  return (
    <div>
      <button
        type="button"
        onClick={pay}
        className="rounded-full bg-ink px-5 py-3 text-paper"
      >
        Pay for this stay
      </button>
      {error ? <p className="mt-3 text-sm text-muted">{error}</p> : null}
    </div>
  );
}
