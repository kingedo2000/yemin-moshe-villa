-- Yemin Moshe Villa booking schema.
-- Apply in the Supabase SQL editor or with the Supabase CLI.
-- Server routes use the service role key. RLS is enabled so anon/authenticated
-- clients cannot read guest data even if a publishable key is exposed.

create extension if not exists btree_gist;

create table if not exists public.property_settings (
  id smallint primary key default 1 check (id = 1),
  nightly_usd numeric(10,2) not null default 1148,
  cleaning_usd numeric(10,2) not null default 200,
  extra_guest_usd numeric(10,2) not null default 36,
  extra_guest_after integer not null default 4,
  min_nights integer not null default 3,
  advance_notice_days integer not null default 1,
  weekly_discount_percent numeric(5,2) not null default 5,
  monthly_discount_percent numeric(5,2) not null default 15,
  max_guests integer not null default 12,
  tax_percent numeric(5,2) not null default 0,
  instant_booking boolean not null default false,
  full_refund_days integer not null default 30,
  partial_refund_days integer not null default 7,
  partial_refund_percent numeric(5,2) not null default 50,
  updated_at timestamptz not null default now()
);

insert into public.property_settings (id) values (1)
on conflict (id) do nothing;

create table if not exists public.rate_overrides (
  id bigint generated always as identity primary key,
  name text,
  start_date date not null,
  end_date date not null,
  nightly_usd numeric(10,2),
  min_nights integer,
  created_at timestamptz not null default now(),
  check (end_date > start_date)
);

create table if not exists public.calendar_feeds (
  id text primary key,
  name text not null,
  kind text not null,
  url text,
  required boolean not null default false,
  last_success_at timestamptz,
  last_attempt_at timestamptz,
  last_error text,
  last_event_count integer not null default 0,
  updated_at timestamptz not null default now()
);

insert into public.calendar_feeds (id, name, kind, required) values
  ('airbnb', 'Airbnb', 'airbnb', true),
  ('vrbo', 'Vrbo', 'vrbo', true),
  ('booking', 'Booking.com', 'booking', false),
  ('extra', 'Extra calendar', 'extra', false)
on conflict (id) do nothing;

create table if not exists public.imported_events (
  id bigint generated always as identity primary key,
  feed_id text not null references public.calendar_feeds(id) on delete cascade,
  uid text not null,
  start_date date not null,
  end_date date not null,
  summary text not null default 'Reserved',
  imported_at timestamptz not null default now(),
  unique (feed_id, uid),
  check (end_date > start_date)
);

create index if not exists imported_events_feed_id_idx on public.imported_events (feed_id);
create index if not exists imported_events_dates_idx on public.imported_events (start_date, end_date);

create table if not exists public.calendar_blocks (
  id bigint generated always as identity primary key,
  start_date date not null,
  end_date date not null,
  reason text,
  created_at timestamptz not null default now(),
  check (end_date > start_date)
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  public_token text not null unique,
  status text not null check (status in (
    'pending', 'approved', 'awaiting_payment', 'paid', 'declined', 'cancelled', 'expired'
  )),
  check_in date not null,
  check_out date not null,
  guests integer not null check (guests between 1 and 12),
  guest_name text not null,
  guest_email text not null,
  guest_phone text,
  guest_message text,
  quote jsonb not null,
  total_usd numeric(10,2) not null,
  payment_method text check (payment_method in ('stripe', 'manual', 'unpaid')),
  stripe_session_id text,
  stripe_payment_intent text,
  hold_dates boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (check_out > check_in)
);

create index if not exists bookings_status_idx on public.bookings (status);
create index if not exists bookings_dates_idx on public.bookings (check_in, check_out);
create index if not exists bookings_token_idx on public.bookings (public_token);

alter table public.bookings
  drop constraint if exists bookings_no_overlap;

alter table public.bookings
  add constraint bookings_no_overlap
  exclude using gist (
    daterange(check_in, check_out, '[)') with &&
  )
  where (hold_dates and status in ('pending', 'approved', 'awaiting_payment', 'paid'));

create table if not exists public.sync_alerts (
  id bigint generated always as identity primary key,
  kind text not null,
  message text not null,
  imported_uid text,
  booking_id uuid references public.bookings(id) on delete set null,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index if not exists sync_alerts_booking_id_idx on public.sync_alerts (booking_id);

create table if not exists public.sync_state (
  id smallint primary key default 1 check (id = 1),
  healthy boolean not null default false,
  fail_closed_reason text,
  last_refresh_at timestamptz,
  updated_at timestamptz not null default now()
);

insert into public.sync_state (id) values (1)
on conflict (id) do nothing;

alter table public.property_settings enable row level security;
alter table public.rate_overrides enable row level security;
alter table public.calendar_feeds enable row level security;
alter table public.imported_events enable row level security;
alter table public.calendar_blocks enable row level security;
alter table public.bookings enable row level security;
alter table public.sync_alerts enable row level security;
alter table public.sync_state enable row level security;

revoke all on table public.property_settings from anon, authenticated;
revoke all on table public.rate_overrides from anon, authenticated;
revoke all on table public.calendar_feeds from anon, authenticated;
revoke all on table public.imported_events from anon, authenticated;
revoke all on table public.calendar_blocks from anon, authenticated;
revoke all on table public.bookings from anon, authenticated;
revoke all on table public.sync_alerts from anon, authenticated;
revoke all on table public.sync_state from anon, authenticated;

grant select, insert, update, delete on table public.property_settings to service_role;
grant select, insert, update, delete on table public.rate_overrides to service_role;
grant select, insert, update, delete on table public.calendar_feeds to service_role;
grant select, insert, update, delete on table public.imported_events to service_role;
grant select, insert, update, delete on table public.calendar_blocks to service_role;
grant select, insert, update, delete on table public.bookings to service_role;
grant select, insert, update, delete on table public.sync_alerts to service_role;
grant select, insert, update, delete on table public.sync_state to service_role;

create or replace function public.create_booking_hold(
  p_public_token text,
  p_status text,
  p_check_in date,
  p_check_out date,
  p_guests integer,
  p_guest_name text,
  p_guest_email text,
  p_guest_phone text,
  p_guest_message text,
  p_quote jsonb,
  p_total_usd numeric
) returns public.bookings
language plpgsql
security invoker
set search_path = public
as $$
declare
  created public.bookings;
begin
  perform pg_advisory_xact_lock(87236401);

  if exists (
    select 1 from public.imported_events
    where daterange(start_date, end_date, '[)') && daterange(p_check_in, p_check_out, '[)')
  ) or exists (
    select 1 from public.calendar_blocks
    where daterange(start_date, end_date, '[)') && daterange(p_check_in, p_check_out, '[)')
  ) or exists (
    select 1 from public.bookings
    where hold_dates
      and status in ('pending', 'approved', 'awaiting_payment', 'paid')
      and daterange(check_in, check_out, '[)') && daterange(p_check_in, p_check_out, '[)')
  ) then
    raise exception 'dates_unavailable' using errcode = 'exclusion_violation';
  end if;

  insert into public.bookings (
    public_token, status, check_in, check_out, guests,
    guest_name, guest_email, guest_phone, guest_message,
    quote, total_usd, payment_method, hold_dates
  ) values (
    p_public_token, p_status, p_check_in, p_check_out, p_guests,
    p_guest_name, p_guest_email, p_guest_phone, p_guest_message,
    p_quote, p_total_usd, 'unpaid', true
  )
  returning * into created;

  return created;
end;
$$;

revoke all on function public.create_booking_hold(
  text, text, date, date, integer, text, text, text, text, jsonb, numeric
) from public, anon, authenticated;
grant execute on function public.create_booking_hold(
  text, text, date, date, integer, text, text, text, text, jsonb, numeric
) to service_role;
