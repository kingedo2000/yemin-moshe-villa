# Launch setup

This repository is public. Do not commit real iCal URLs, API keys, webhook secrets, or guest data.

No Supabase project, Stripe account, or email provider is created by this change. Create those in the owner's accounts when ready.

## 1. Vercel project settings

The previous site was a static HTML deploy. After this pull request is merged, the Vercel project must use the Next.js framework.

1. Open the Vercel project for yeminmoshevilla.com.
2. Set **Framework Preset** to **Next.js**. `vercel.json` already requests this override for new deployments, but confirm the dashboard is not still pinned to a static/Other preset.
3. Leave the root directory as the repository root.
4. Build command: `npm run build` (or the Next.js default).
5. Output: Next.js default. Do not use a static `out` export, and do not leave Output Directory set to `.` or `public`.
6. Add the environment variables below for Production and Preview.
7. Confirm the production domain is `www.yeminmoshevilla.com` and that the canonical host matches.

The committed cron runs once a day because this Vercel account is on Hobby, which only allows daily cron jobs. Booking requests, approvals, and payments still re-check the Airbnb and Vrbo feeds live. If the project is upgraded to Pro, change the schedule in `vercel.json` to `*/15 * * * *` for a 15-minute refresh.

Do not deploy this branch to production until the owner has reviewed the pull request.

## 2. Supabase

1. Create a project.
2. Run `supabase/migrations/20261230120000_init.sql` in the SQL editor.
3. Copy the project URL and the **service role** key into Vercel:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Do not put the service role key in any `NEXT_PUBLIC_` variable.

Row-level security is enabled and anon/authenticated roles have no table grants. All booking reads and writes go through server routes.

## 3. Connect Airbnb and Vrbo calendars

The site stays in sync both ways.

### Import availability into this site

1. In Airbnb: Listing → Availability → Connect calendars → Export calendar. Copy the iCal URL.
2. In Vrbo: Calendar → Import/Export → Export. Copy the iCal URL.
3. Optional: export a Booking.com or other iCal feed.
4. Set:
   - `ICAL_AIRBNB_URL` (required)
   - `ICAL_VRBO_URL` (required)
   - `ICAL_BOOKING_URL` (optional)
   - `ICAL_EXTRA_URL` (optional)

If a required feed is missing, unreachable, or not a valid iCalendar file, the site fails closed and will not accept bookings. An empty but valid Vrbo feed is allowed.

The booking flow refreshes feeds when they are more than five minutes old, and it re-checks live immediately before accepting a request, approving a stay, or taking payment.

### Export direct bookings back to Airbnb and Vrbo

1. Generate a long random `ICAL_EXPORT_TOKEN`.
2. After deploy, the feed URL is:

```text
https://www.yeminmoshevilla.com/api/calendar/export?token=YOUR_TOKEN
```

3. In Airbnb, import that URL as an external calendar.
4. In Vrbo, import the same URL.

The export contains only direct bookings that hold dates and manual blocks. It uses all-day events with exclusive end dates, a generic `Reserved` summary, and no guest names, emails, or phone numbers. Imported Airbnb/Vrbo events are not written back out, which avoids a sync loop.

## 4. Admin

Set:

- `ADMIN_PASSWORD`
- `ADMIN_SESSION_SECRET` (long random string)

Then open `/admin` to approve or decline requests, mark a booking paid, block dates, edit rates, and review feed status.

## 5. Payments

1. Create a Stripe account.
2. Set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`.
3. Point a Stripe webhook at `https://www.yeminmoshevilla.com/api/stripe/webhook` for `checkout.session.completed`.

Default flow: guest requests, host approves, guest pays. Instant booking stays off unless `INSTANT_BOOKING=true` or the admin toggle is enabled.

If Stripe is not configured, the host can still mark a booking paid manually.

## 6. Email

1. Create a Resend account and verify a sending domain.
2. Set `RESEND_API_KEY`, `EMAIL_FROM`, and `HOST_EMAIL`.

If email is not configured, booking still works; notifications are skipped.

## 7. Optional analytics

Set `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` or `NEXT_PUBLIC_GA_MEASUREMENT_ID`. Leave both empty to disable analytics.

## 8. Preview demo mode

On a Vercel Preview deployment only, `DEMO_MODE=true` enables sample availability and a visible demo banner. Production ignores this flag.

## Assumptions to confirm

- Length-of-stay discounts apply to nightly rent plus extra-guest fees, not to the cleaning fee.
- Pending requests hold dates so Airbnb/Vrbo cannot sell the same nights while the host reviews.
- Check-in and checkout times are 4:00 PM and 11:00 AM Israel time.
- The starting rates and cancellation policy in the brief are correct.
- The two photos that identify the exact house or street were left off the public gallery.
