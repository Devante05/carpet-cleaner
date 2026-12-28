import "server-only";

import { randomInt } from "node:crypto";
import { business } from "./business";
import {
  SLOT_HOURS,
  QuoteError,
  centralNow,
  checkBookingDate,
  computeQuote,
  isSlotTooSoon,
  toBookingRow,
  type BookingRow,
  type DayAvailability,
  type Quote,
  type SlotAvailability,
  type SlotHour,
} from "./booking";
import { sendBookingRequestEmails } from "./email";
import { createAdminClient } from "./supabase/server";
import { bookingRequestSchema } from "./validation";

/* -------------------------------------------------------------------------- */
/* Availability                                                                */
/* -------------------------------------------------------------------------- */

/**
 * Returns the eight arrival windows for a Central-Time calendar date with a
 * reason for any window that can't be booked.
 */
export async function getDayAvailability(date: string): Promise<DayAvailability> {
  const admin = createAdminClient();
  if (!admin) throw new Error("Booking backend is not configured.");

  const [{ data: bookingRows, error: bookingsError }, { data: blockRows, error: blocksError }] =
    await Promise.all([
      admin
        .from("bookings")
        .select("slot_start")
        .eq("service_date", date)
        .in("status", ["pending", "confirmed"]),
      admin
        .from("availability_blocks")
        .select("slot_start")
        .eq("block_date", date),
    ]);

  if (bookingsError) throw new Error(bookingsError.message);
  if (blocksError) throw new Error(blocksError.message);

  const taken = new Set((bookingRows ?? []).map((row) => Number(row.slot_start)));
  const blocks = blockRows ?? [];
  const wholeDayBlocked = blocks.some((row) => row.slot_start === null);
  const blockedSlots = new Set(
    blocks
      .filter((row) => row.slot_start !== null)
      .map((row) => Number(row.slot_start)),
  );

  const now = centralNow();
  const slots: SlotAvailability[] = SLOT_HOURS.map((slotStart) => {
    let reason: SlotAvailability["reason"] = null;
    if (isSlotTooSoon(date, slotStart, now)) reason = "past";
    else if (wholeDayBlocked || blockedSlots.has(slotStart)) reason = "blocked";
    else if (taken.has(slotStart)) reason = "booked";
    return { slotStart, available: reason === null, reason };
  });

  return { date, slots };
}

/* -------------------------------------------------------------------------- */
/* Booking requests                                                            */
/* -------------------------------------------------------------------------- */

const REFERENCE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function generateReference(): string {
  let code = "";
  for (let index = 0; index < 6; index += 1) {
    code += REFERENCE_ALPHABET[randomInt(REFERENCE_ALPHABET.length)];
  }
  return `WCC-${code}`;
}

export type BookingIssue = { path: string; message: string };

export type CreateBookingResult =
  | {
      ok: true;
      reference: string;
      quote: Quote;
      serviceDate: string;
      slotStart: SlotHour;
      confirmationEmailSent: boolean;
    }
  | {
      ok: false;
      code:
        | "not_configured"
        | "invalid"
        | "rate_limited"
        | "slot_unavailable"
        | "slot_taken"
        | "server_error";
      message: string;
      issues?: BookingIssue[];
    };

const SERVICE_AREA_ERROR = (zip: string) =>
  `We don't currently serve ZIP ${zip}. Our service area is a ${business.serviceArea.radiusMiles}-mile radius around ${business.serviceArea.baseZip} in ${business.serviceArea.city} — call ${business.phone.display} if you're not sure.`;

/**
 * Validates a public booking request, recomputes the price, enforces
 * availability, stores the booking, and sends notification emails.
 */
export async function createBookingRequest(rawInput: unknown): Promise<CreateBookingResult> {
  const admin = createAdminClient();
  if (!admin) {
    return {
      ok: false,
      code: "not_configured",
      message:
        "Online booking isn't available right now. Please call or email us to book.",
    };
  }

  const parsed = bookingRequestSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      code: "invalid",
      message: "Please check the highlighted details and try again.",
      issues: parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    };
  }
  const input = parsed.data;

  const dateCheck = checkBookingDate(input.date);
  if (!dateCheck.ok) {
    const message =
      dateCheck.reason === "past"
        ? "Please choose today or a later date."
        : dateCheck.reason === "too_far"
          ? `Bookings open up to ${business.booking.maxAdvanceDays} days ahead.`
          : "Choose a valid date.";
    return {
      ok: false,
      code: "invalid",
      message,
      issues: [{ path: "date", message }],
    };
  }

  const slotStart = input.slotStart as SlotHour;
  if (!(SLOT_HOURS as readonly number[]).includes(slotStart)) {
    const message = "Choose an available arrival window.";
    return { ok: false, code: "invalid", message, issues: [{ path: "slotStart", message }] };
  }

  let quote: Quote;
  try {
    quote = computeQuote({
      serviceId: input.serviceId,
      rooms: input.rooms,
      addons: input.addons,
    });
  } catch (error) {
    if (error instanceof QuoteError) {
      return {
        ok: false,
        code: "invalid",
        message: error.message,
        issues: [{ path: "service", message: error.message }],
      };
    }
    throw error;
  }

  if (!(business.serviceArea.zips as readonly string[]).includes(input.address.zip)) {
    const message = SERVICE_AREA_ERROR(input.address.zip);
    return {
      ok: false,
      code: "invalid",
      message,
      issues: [{ path: "address.zip", message }],
    };
  }

  const now = centralNow();
  if (isSlotTooSoon(input.date, slotStart, now)) {
    return {
      ok: false,
      code: "slot_unavailable",
      message: "That arrival window has already passed. Please pick another time.",
    };
  }

  // Friendly availability check before inserting (the unique index is the real guard).
  const [{ data: blockRows, error: blockError }, { data: activeRows, error: activeError }] =
    await Promise.all([
      admin
        .from("availability_blocks")
        .select("slot_start")
        .eq("block_date", input.date),
      admin
        .from("bookings")
        .select("id")
        .eq("service_date", input.date)
        .eq("slot_start", slotStart)
        .in("status", ["pending", "confirmed"])
        .limit(1),
    ]);

  if (blockError || activeError) {
    console.error("[booking] availability lookup failed", blockError ?? activeError);
    return {
      ok: false,
      code: "server_error",
      message: "We couldn't save your request right now. Please try again or call us.",
    };
  }

  const blocked = (blockRows ?? []).some(
    (row) => row.slot_start === null || Number(row.slot_start) === slotStart,
  );
  if (blocked || (activeRows ?? []).length > 0) {
    return {
      ok: false,
      code: "slot_taken",
      message:
        "Sorry, that arrival window was just taken or blocked. Please pick another time.",
    };
  }

  // Light abuse guard: limit how many requests one email can create per day.
  const since = now.minus({ hours: 24 }).toUTC().toISO();
  const { count, error: countError } = await admin
    .from("bookings")
    .select("id", { count: "exact", head: true })
    .eq("email", input.customer.email)
    .gte("created_at", since as string);
  if (countError) {
    console.error("[booking] rate-limit lookup failed", countError);
  }
  if ((count ?? 0) >= business.booking.maxRequestsPerEmailPerDay) {
    return {
      ok: false,
      code: "rate_limited",
      message: `We've already received several requests from this email. Please call us at ${business.phone.display} so we can help.`,
    };
  }

  const basePayload = {
    status: "pending" as const,
    service_id: quote.serviceId,
    rooms: quote.rooms,
    addons: quote.addonLines,
    total_cents: quote.totalCents,
    service_date: input.date,
    slot_start: slotStart,
    customer_name: input.customer.name,
    phone: input.customer.phone,
    email: input.customer.email,
    street: input.address.street,
    unit: input.address.unit || null,
    city: input.address.city,
    zip: input.address.zip,
    notes: input.notes || null,
  };

  let created: BookingRow | null = null;
  for (let attempt = 0; attempt < 3 && !created; attempt += 1) {
    const reference = generateReference();
    const { data, error } = await admin
      .from("bookings")
      .insert({ ...basePayload, reference })
      .select("*")
      .single();

    if (!error && data) {
      created = toBookingRow(data as Record<string, unknown>);
      break;
    }

    const detail = `${error?.message ?? ""} ${error?.details ?? ""}`;
    if (error?.code === "23505") {
      if (detail.includes("bookings_active_slot_uidx")) {
        return {
          ok: false,
          code: "slot_taken",
          message:
            "Sorry, that arrival window was just taken. Please pick another time.",
        };
      }
      if (detail.toLowerCase().includes("reference")) {
        continue; // Extremely unlikely reference collision — try a new code.
      }
    }

    console.error("[booking] insert failed", error);
    return {
      ok: false,
      code: "server_error",
      message: "We couldn't save your request right now. Please try again or call us.",
    };
  }

  if (!created) {
    return {
      ok: false,
      code: "server_error",
      message: "We couldn't save your request right now. Please try again or call us.",
    };
  }

  let confirmationEmailSent = false;
  try {
    const emailResult = await sendBookingRequestEmails(created);
    confirmationEmailSent = emailResult.customerSent;
  } catch (error) {
    console.error("[booking] email step failed", error);
  }

  return {
    ok: true,
    reference: created.reference,
    quote,
    serviceDate: created.service_date,
    slotStart: created.slot_start,
    confirmationEmailSent,
  };
}
