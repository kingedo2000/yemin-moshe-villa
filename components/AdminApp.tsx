"use client";

import { useEffect, useState } from "react";

type AdminState = {
  mode: string;
  settings: Record<string, number | boolean>;
  overrides: Array<Record<string, unknown>>;
  bookings: Array<Record<string, unknown>>;
  blocks: Array<Record<string, unknown>>;
  feeds: Array<Record<string, unknown>>;
  alerts: Array<Record<string, unknown>>;
  sync: { healthy: boolean; failClosedReason: string | null; lastRefreshAt: string | null };
  exportPath: string | null;
};

export function AdminApp() {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [state, setState] = useState<AdminState | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const response = await fetch("/api/admin/state");
    if (response.status === 401) {
      setAuthed(false);
      return;
    }
    const data = await response.json();
    if (!response.ok) {
      setError(data.error);
      return;
    }
    setAuthed(true);
    setState(data);
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/state")
      .then(async (response) => {
        if (cancelled) return;
        if (response.status === 401) {
          setAuthed(false);
          return;
        }
        const data = await response.json();
        if (!response.ok) {
          setError(data.error);
          return;
        }
        setAuthed(true);
        setState(data);
      })
      .catch(() => {
        if (!cancelled) setAuthed(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function login(formData: FormData) {
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: formData.get("password") }),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error);
      return;
    }
    setPassword("");
    await load();
  }

  async function act(id: string, action: string) {
    const response = await fetch(`/api/admin/bookings/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = await response.json();
    if (!response.ok) setError(data.error);
    await load();
  }

  if (!authed) {
    return (
      <form action={login} className="mx-auto max-w-md px-5 py-16">
        <h1 className="font-serif text-4xl">Host admin</h1>
        <p className="mt-3 text-sm text-muted">
          Sign in with the admin password configured on the server.
        </p>
        <input
          className="mt-6 w-full rounded-xl border border-line px-3 py-2"
          type="password"
          name="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Admin password"
        />
        {error ? <p className="mt-3 text-sm">{error}</p> : null}
        <button className="mt-4 rounded-full bg-ink px-4 py-2 text-paper" type="submit">
          Sign in
        </button>
      </form>
    );
  }

  if (!state) return <p className="px-5 py-16">Loading admin…</p>;

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-5 py-12">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-4xl">Host admin</h1>
        <button
          type="button"
          className="text-sm underline"
          onClick={async () => {
            await fetch("/api/admin/logout", { method: "POST" });
            setAuthed(false);
          }}
        >
          Sign out
        </button>
      </div>
      {state.mode === "demo" ? (
        <p className="rounded-2xl bg-bronze px-4 py-3 text-sm text-white">
          Demo mode: changes stay in this preview and do not affect production.
        </p>
      ) : null}
      {error ? <p className="text-sm text-bronze-dark">{error}</p> : null}

      <section>
        <h2 className="font-serif text-3xl">Calendar sync</h2>
        <p className="mt-2 text-sm text-muted">
          {state.sync.healthy ? "Feeds are healthy." : state.sync.failClosedReason}
          {state.sync.lastRefreshAt ? ` Last refresh: ${state.sync.lastRefreshAt}` : ""}
        </p>
        <button
          type="button"
          className="mt-3 rounded-full border border-line px-4 py-2 text-sm"
          onClick={async () => {
            await fetch("/api/admin/sync", { method: "POST" });
            await load();
          }}
        >
          Refresh now
        </button>
        <ul className="mt-4 space-y-2 text-sm">
          {state.feeds.map((feed) => (
            <li key={String(feed.id)} className="rounded-xl border border-line p-3">
              <strong>{String(feed.name)}</strong> — {feed.ok ? "OK" : "Problem"} ·{" "}
              {String(feed.eventCount)} events · last success{" "}
              {String(feed.lastSuccessAt || "never")}
              {feed.lastError ? ` · ${String(feed.lastError)}` : ""}
            </li>
          ))}
        </ul>
        {state.exportPath ? (
          <p className="mt-3 text-sm">
            Export URL path: <code>{state.exportPath}</code>
          </p>
        ) : (
          <p className="mt-3 text-sm text-muted">Set ICAL_EXPORT_TOKEN to enable the export feed.</p>
        )}
      </section>

      <section>
        <h2 className="font-serif text-3xl">Overlap alerts</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {state.alerts.length === 0 ? <li>No alerts.</li> : null}
          {state.alerts.map((alert) => (
            <li key={String(alert.id)} className="rounded-xl border border-line p-3">
              {String(alert.message)}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-serif text-3xl">Bookings</h2>
        <div className="mt-4 space-y-3">
          {state.bookings.map((booking) => (
            <article key={String(booking.id)} className="rounded-2xl border border-line p-4 text-sm">
              <p>
                {String(booking.guestName)} · {String(booking.checkIn)} → {String(booking.checkOut)} ·{" "}
                {String(booking.status)} · ${String(booking.totalUsd)}
              </p>
              <p className="text-muted">{String(booking.guestEmail)}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="rounded-full border px-3 py-1" onClick={() => act(String(booking.id), "approve")}>
                  Approve
                </button>
                <button type="button" className="rounded-full border px-3 py-1" onClick={() => act(String(booking.id), "decline")}>
                  Decline
                </button>
                <button type="button" className="rounded-full border px-3 py-1" onClick={() => act(String(booking.id), "cancel")}>
                  Cancel
                </button>
                <button type="button" className="rounded-full border px-3 py-1" onClick={() => act(String(booking.id), "mark_paid")}>
                  Mark paid
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-serif text-3xl">Block dates</h2>
        <form
          className="mt-4 grid gap-3 md:grid-cols-4"
          action={async (formData) => {
            await fetch("/api/admin/blocks", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                startDate: formData.get("startDate"),
                endDate: formData.get("endDate"),
                reason: formData.get("reason"),
              }),
            });
            await load();
          }}
        >
          <input className="rounded-xl border px-3 py-2" type="date" name="startDate" required />
          <input className="rounded-xl border px-3 py-2" type="date" name="endDate" required />
          <input className="rounded-xl border px-3 py-2" name="reason" placeholder="Reason" />
          <button className="rounded-full bg-ink px-4 py-2 text-paper" type="submit">
            Add block
          </button>
        </form>
        <ul className="mt-4 space-y-2 text-sm">
          {state.blocks.map((block) => (
            <li key={String(block.id)}>
              {String(block.startDate)} → {String(block.endDate)} {String(block.reason || "")}
              <button
                type="button"
                className="ml-3 underline"
                onClick={async () => {
                  await fetch("/api/admin/blocks", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ deleteId: block.id }),
                  });
                  await load();
                }}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-serif text-3xl">Rates</h2>
        <form
          className="mt-4 grid gap-3 md:grid-cols-3"
          action={async (formData) => {
            await fetch("/api/admin/settings", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                nightlyUsd: Number(formData.get("nightlyUsd")),
                cleaningUsd: Number(formData.get("cleaningUsd")),
                extraGuestUsd: Number(formData.get("extraGuestUsd")),
                minNights: Number(formData.get("minNights")),
                instantBooking: formData.get("instantBooking") === "on",
              }),
            });
            await load();
          }}
        >
          <label className="text-sm">
            Nightly USD
            <input className="mt-1 w-full rounded-xl border px-3 py-2" name="nightlyUsd" defaultValue={String(state.settings.nightlyUsd)} />
          </label>
          <label className="text-sm">
            Cleaning USD
            <input className="mt-1 w-full rounded-xl border px-3 py-2" name="cleaningUsd" defaultValue={String(state.settings.cleaningUsd)} />
          </label>
          <label className="text-sm">
            Extra guest USD
            <input className="mt-1 w-full rounded-xl border px-3 py-2" name="extraGuestUsd" defaultValue={String(state.settings.extraGuestUsd)} />
          </label>
          <label className="text-sm">
            Minimum nights
            <input className="mt-1 w-full rounded-xl border px-3 py-2" name="minNights" defaultValue={String(state.settings.minNights)} />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="instantBooking" defaultChecked={Boolean(state.settings.instantBooking)} />
            Instant booking
          </label>
          <button className="rounded-full bg-ink px-4 py-2 text-paper" type="submit">
            Save rates
          </button>
        </form>
        <form
          className="mt-6 grid gap-3 md:grid-cols-5"
          action={async (formData) => {
            await fetch("/api/admin/rates", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                name: formData.get("name"),
                startDate: formData.get("startDate"),
                endDate: formData.get("endDate"),
                nightlyUsd: formData.get("nightlyUsd"),
                minNights: formData.get("minNights"),
              }),
            });
            await load();
          }}
        >
          <input className="rounded-xl border px-3 py-2" name="name" placeholder="Season name" />
          <input className="rounded-xl border px-3 py-2" type="date" name="startDate" required />
          <input className="rounded-xl border px-3 py-2" type="date" name="endDate" required />
          <input className="rounded-xl border px-3 py-2" name="nightlyUsd" placeholder="Nightly USD" />
          <input className="rounded-xl border px-3 py-2" name="minNights" placeholder="Min nights" />
          <button className="rounded-full border px-4 py-2" type="submit">
            Add seasonal rate
          </button>
        </form>
      </section>
    </div>
  );
}
