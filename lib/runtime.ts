export type BookingMode = "unconfigured" | "demo" | "live";

export function demoModeEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  if (env.DEMO_MODE !== "true") return false;
  if (env.VERCEL_ENV === "production") return false;
  if (env.NODE_ENV === "production" && env.VERCEL_ENV !== "preview") return false;
  return true;
}

export function supabaseConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(
    env.SUPABASE_URL?.trim() && env.SUPABASE_SERVICE_ROLE_KEY?.trim(),
  );
}

export function bookingMode(env: NodeJS.ProcessEnv = process.env): BookingMode {
  if (demoModeEnabled(env)) return "demo";
  if (supabaseConfigured(env)) return "live";
  return "unconfigured";
}

export function calendarsConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env.ICAL_AIRBNB_URL?.trim() && env.ICAL_VRBO_URL?.trim());
}

export function stripeConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env.STRIPE_SECRET_KEY?.trim() && env.STRIPE_WEBHOOK_SECRET?.trim());
}

export function emailConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env.RESEND_API_KEY?.trim() && env.EMAIL_FROM?.trim());
}

export function instantBookingEnabled(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  return env.INSTANT_BOOKING === "true";
}
