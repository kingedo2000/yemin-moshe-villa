import { CONTACT, SITE_NAME } from "./site";
import { emailConfigured } from "./runtime";
import type { BookingRecord } from "./store/types";

async function sendEmail(to: string, subject: string, text: string): Promise<void> {
  if (!emailConfigured()) return;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to: [to],
      subject,
      text,
    }),
  });
  if (!response.ok) {
    const body = await response.text();
    console.error("Email send failed", response.status, body);
  }
}

function hostInbox(): string {
  return process.env.HOST_EMAIL?.trim() || CONTACT.email;
}

export async function notifyBookingRequested(booking: BookingRecord): Promise<void> {
  const summary = `${booking.guestName} requested ${booking.checkIn} to ${booking.checkOut} for ${booking.guests} guests. Total $${booking.totalUsd}.`;
  await sendEmail(
    hostInbox(),
    `${SITE_NAME}: new booking request`,
    `${summary}\nReview it in the admin area.`,
  );
  await sendEmail(
    booking.guestEmail,
    `${SITE_NAME}: we received your request`,
    `Thank you, ${booking.guestName}. We received your request for ${booking.checkIn} to ${booking.checkOut}. The host will review it and email you if it is approved. This is not a confirmed reservation yet.`,
  );
}

export async function notifyBookingApproved(booking: BookingRecord, payUrl: string): Promise<void> {
  await sendEmail(
    booking.guestEmail,
    `${SITE_NAME}: your stay was approved`,
    `Your request for ${booking.checkIn} to ${booking.checkOut} was approved. Please complete payment here: ${payUrl}`,
  );
}

export async function notifyBookingPaid(booking: BookingRecord): Promise<void> {
  await sendEmail(
    hostInbox(),
    `${SITE_NAME}: booking paid`,
    `${booking.guestName} paid for ${booking.checkIn} to ${booking.checkOut}.`,
  );
  await sendEmail(
    booking.guestEmail,
    `${SITE_NAME}: payment received`,
    `Payment received for ${booking.checkIn} to ${booking.checkOut}. Check-in is 4:00 PM and checkout is 11:00 AM Israel time. The host will send arrival details separately.`,
  );
}

export async function notifyBookingDeclined(booking: BookingRecord): Promise<void> {
  await sendEmail(
    booking.guestEmail,
    `${SITE_NAME}: request update`,
    `We are unable to confirm ${booking.checkIn} to ${booking.checkOut}. Please choose other dates or contact the host.`,
  );
}

export async function notifyOverlapAlert(message: string): Promise<void> {
  await sendEmail(hostInbox(), `${SITE_NAME}: calendar overlap`, message);
}
