# Yemin Moshe Villa

Direct-booking website for the private villa in Yemin Moshe, Jerusalem.

Canonical site: [https://www.yeminmoshevilla.com](https://www.yeminmoshevilla.com)

## What this repo contains

- Editorial marketing pages, local photo gallery, and lightbox
- Direct booking with request-to-book by default
- Two-way iCal sync with Airbnb and Vrbo
- Host admin for bookings, blocks, rates, and sync status

The public pages still work when booking services are not configured. In that case the booking page asks guests to contact the host. It never pretends a reservation was made.

## Local development

```bash
cp .env.example .env.local
npm install
npm test
npm run dev
```

For a labeled preview without Supabase, set `DEMO_MODE=true` in `.env.local`. Demo mode is ignored when `VERCEL_ENV=production`.

## Setup before launch

See [docs/SETUP.md](docs/SETUP.md) for Supabase, calendar feeds, Stripe, email, Vercel project settings, and the exact calendar connection steps.

## Tests

```bash
npm test
```

Pricing, availability, iCal parsing, fail-closed sync, and overlap protection are covered with realistic Airbnb and Vrbo feed samples.
