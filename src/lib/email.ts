import "server-only";

import { Resend } from "resend";
import { business, getService } from "./business";
import {
  formatMoney,
  formatServiceDate,
  slotLabel,
  type BookingRow,
  type BookingStatus,
} from "./booking";
import { OWNER_EMAIL } from "./owner";

function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3100";
}

type EmailConfig = { apiKey: string; from: string; notify: string };

function getEmailConfig(): EmailConfig | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return null;
  return {
    apiKey,
    from:
      process.env.EMAIL_FROM?.trim() ||
      `${business.name} <onboarding@resend.dev>`,
    notify: process.env.BOOKING_NOTIFICATION_EMAIL?.trim() || OWNER_EMAIL,
  };
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

type SummaryRow = { label: string; value: string };

function fullAddress(booking: BookingRow): string {
  return [booking.street, booking.unit, `${booking.city}, TX ${booking.zip}`]
    .filter((part) => part && part.trim().length > 0)
    .join(", ");
}

function bookingSummaryRows(booking: BookingRow): SummaryRow[] {
  const service = getService(booking.service_id);
  const addonsText =
    booking.addons.length > 0
      ? booking.addons.map((addon) => `${addon.name} × ${addon.qty}`).join(", ")
      : "None";
  return [
    { label: "Reference", value: booking.reference },
    {
      label: "Service",
      value: service
        ? `${service.name} — ${booking.rooms} ${booking.rooms === 1 ? "room" : "rooms"}`
        : booking.service_id,
    },
    { label: "Add-ons", value: addonsText },
    { label: "Date", value: formatServiceDate(booking.service_date) },
    { label: "Arrival window", value: slotLabel(booking.slot_start) },
    { label: "Address", value: fullAddress(booking) },
    { label: "Estimated total", value: formatMoney(booking.total_cents) },
  ];
}

function renderHtml(options: {
  heading: string;
  intro: string;
  rows: SummaryRow[];
  closingHtml?: string;
}): string {
  const rowsHtml = options.rows
    .map(
      (row) =>
        `<tr><td style="padding:7px 16px 7px 0;color:#6b6158;font-size:13px;line-height:20px;white-space:nowrap;vertical-align:top;">${escapeHtml(row.label)}</td><td style="padding:7px 0;color:#1c1917;font-size:14px;line-height:20px;font-weight:600;vertical-align:top;">${escapeHtml(row.value)}</td></tr>`,
    )
    .join("");

  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background-color:#f5efe6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f5efe6;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #ebe1d2;">
            <tr>
              <td style="background-color:#1c1917;padding:20px 28px;">
                <span style="color:#fbf8f3;font-size:16px;font-weight:700;letter-spacing:0.02em;">Williams</span>
                <span style="color:#fadcd8;font-size:10px;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;">&nbsp; Carpet Cleaning</span>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 28px 8px;">
                <h1 style="margin:0 0 12px;color:#1c1917;font-size:24px;line-height:31px;font-weight:700;">${escapeHtml(options.heading)}</h1>
                <p style="margin:0 0 18px;color:#3a3430;font-size:15px;line-height:24px;">${escapeHtml(options.intro)}</p>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#fbf8f3;border:1px solid #ebe1d2;border-radius:12px;padding:8px 16px;">
                  ${rowsHtml}
                </table>
                ${options.closingHtml ?? ""}
              </td>
            </tr>
            <tr>
              <td style="padding:16px 28px 28px;">
                <p style="margin:0;color:#6b6158;font-size:12px;line-height:19px;">
                  ${escapeHtml(business.name)} · ${escapeHtml(business.serviceArea.city)}, ${escapeHtml(business.serviceArea.state)} ·
                  <a href="${business.phone.tel}" style="color:#b02420;text-decoration:none;">${escapeHtml(business.phone.display)}</a> ·
                  <a href="mailto:${business.email}" style="color:#b02420;text-decoration:none;">${escapeHtml(business.email)}</a><br/>
                  ${escapeHtml(business.hours.summary)} (${escapeHtml(business.hours.timezoneLabel)})
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function renderText(options: {
  heading: string;
  intro: string;
  rows: SummaryRow[];
  closing?: string;
}): string {
  const lines = options.rows.map((row) => `${row.label}: ${row.value}`);
  return [
    options.heading,
    "",
    options.intro,
    "",
    ...lines,
    ...(options.closing ? ["", options.closing] : []),
    "",
    `${business.name} · ${business.serviceArea.city}, ${business.serviceArea.state}`,
    `${business.phone.display} · ${business.email}`,
    business.hours.summary,
  ].join("\n");
}

async function deliver(
  config: EmailConfig,
  resend: Resend,
  message: { to: string; subject: string; html: string; text: string; replyTo: string },
): Promise<boolean> {
  try {
    const { error } = await resend.emails.send({
      from: config.from,
      to: message.to,
      subject: message.subject,
      html: message.html,
      text: message.text,
      replyTo: message.replyTo,
    });
    if (error) {
      console.error("[email] Resend rejected a message:", error.message ?? error);
      return false;
    }
    return true;
  } catch (error) {
    console.error("[email] Failed to send a message:", error);
    return false;
  }
}

export type BookingEmailResult = { customerSent: boolean; ownerSent: boolean };

/**
 * Sends the customer a "request received" email and notifies the owner.
 * Never throws — email failures must not lose a booking.
 */
export async function sendBookingRequestEmails(
  booking: BookingRow,
): Promise<BookingEmailResult> {
  const config = getEmailConfig();
  if (!config) {
    console.info(
      `[email] RESEND_API_KEY is not set — skipped request emails for ${booking.reference}.`,
    );
    return { customerSent: false, ownerSent: false };
  }

  const resend = new Resend(config.apiKey);
  const summary = bookingSummaryRows(booking);
  const firstName = booking.customer_name.split(" ")[0] || booking.customer_name;
  const ownerUrl = `${getSiteUrl()}/owner`;

  const customerClosing = `<p style="margin:18px 0 0;color:#3a3430;font-size:14px;line-height:22px;">Your arrival window is reserved once we confirm it. We'll contact you at <strong>${escapeHtml(booking.phone)}</strong> or this email to confirm your appointment.</p>
<p style="margin:12px 0 0;color:#6b6158;font-size:13px;line-height:21px;">${escapeHtml(business.paymentTerms)}</p>`;

  const ownerRows: SummaryRow[] = [
    ...summary,
    { label: "Customer", value: booking.customer_name },
    { label: "Phone", value: booking.phone },
    { label: "Email", value: booking.email },
    { label: "Notes", value: booking.notes?.trim() || "None" },
    { label: "Dashboard", value: ownerUrl },
  ];

  const ownerClosing = `<p style="margin:18px 0 0;color:#3a3430;font-size:14px;line-height:22px;">Reply to this email to contact the customer directly, or open the <a href="${ownerUrl}" style="color:#b02420;">owner dashboard</a> to confirm or decline the request.</p>`;

  const [customerSent, ownerSent] = await Promise.all([
    deliver(config, resend, {
      to: booking.email,
      subject: `We received your booking request (${booking.reference})`,
      html: renderHtml({
        heading: `Thanks, ${firstName} — we got your request`,
        intro:
          "Here's a summary of the cleaning you asked for. Your time isn't locked in until we confirm it.",
        rows: summary,
        closingHtml: customerClosing,
      }),
      text: renderText({
        heading: `Thanks, ${firstName} — we got your request`,
        intro:
          "Here's a summary of the cleaning you asked for. Your time isn't locked in until we confirm it.",
        rows: summary,
        closing: `Your arrival window is reserved once we confirm it. We'll contact you at ${booking.phone} or this email to confirm your appointment.\n\n${business.paymentTerms}`,
      }),
      replyTo: config.notify,
    }),
    deliver(config, resend, {
      to: config.notify,
      subject: `New booking request — ${booking.customer_name} · ${formatServiceDate(booking.service_date, { weekday: false })} · ${slotLabel(booking.slot_start)}`,
      html: renderHtml({
        heading: "New booking request",
        intro: `${booking.customer_name} requested a cleaning. Confirm or decline it from the owner dashboard.`,
        rows: ownerRows,
        closingHtml: ownerClosing,
      }),
      text: renderText({
        heading: "New booking request",
        intro: `${booking.customer_name} requested a cleaning. Confirm or decline it from the owner dashboard.`,
        rows: ownerRows,
        closing: ownerUrl,
      }),
      replyTo: booking.email,
    }),
  ]);

  return { customerSent, ownerSent };
}

const STATUS_EMAIL_COPY: Record<
  Exclude<BookingStatus, "pending">,
  { heading: string; intro: string; closing?: string; subject: (booking: BookingRow) => string }
> = {
  confirmed: {
    heading: "Your cleaning is confirmed",
    intro: "You're all set — here are the details for your upcoming cleaning.",
    closing: business.paymentTerms,
    subject: (booking) =>
      `Confirmed: your carpet cleaning on ${formatServiceDate(booking.service_date, { weekday: false })}`,
  },
  declined: {
    heading: "We can't make that time",
    intro:
      "Thanks for your patience. Unfortunately we aren't able to take this booking request. Reply to this email or call us and we'll find another time that works.",
    subject: () => "About your Williams Carpet Cleaning request",
  },
  completed: {
    heading: "Thanks for choosing Williams Carpet Cleaning",
    intro:
      "Your cleaning is marked complete. If you have any questions about your service, reply to this email or give us a call.",
    subject: () => "Your cleaning is complete",
  },
  cancelled: {
    heading: "Your booking has been cancelled",
    intro:
      "Your booking has been cancelled. If this was a mistake or you'd like to rebook, reply to this email or call us.",
    subject: () => "Your Williams Carpet Cleaning booking was cancelled",
  },
};

/**
 * Emails the customer when the owner moves a booking to confirmed, declined,
 * completed, or cancelled. Never throws.
 */
export async function sendBookingStatusEmail(
  booking: BookingRow,
  status: BookingStatus,
): Promise<boolean> {
  if (status === "pending") return false;
  const config = getEmailConfig();
  if (!config) {
    console.info(
      `[email] RESEND_API_KEY is not set — skipped "${status}" email for ${booking.reference}.`,
    );
    return false;
  }

  const copy = STATUS_EMAIL_COPY[status];
  const rows = bookingSummaryRows(booking);
  const firstName = booking.customer_name.split(" ")[0] || booking.customer_name;
  const closingHtml = copy.closing
    ? `<p style="margin:18px 0 0;color:#6b6158;font-size:13px;line-height:21px;">${escapeHtml(copy.closing)}</p>`
    : undefined;

  const resend = new Resend(config.apiKey);
  return deliver(config, resend, {
    to: booking.email,
    subject: copy.subject(booking),
    html: renderHtml({
      heading: `${firstName}, ${copy.heading.charAt(0).toLowerCase()}${copy.heading.slice(1)}`,
      intro: copy.intro,
      rows,
      closingHtml,
    }),
    text: renderText({
      heading: copy.heading,
      intro: copy.intro,
      rows,
      closing: copy.closing,
    }),
    replyTo: config.notify,
  });
}
