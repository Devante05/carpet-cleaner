import { DateTime } from "luxon";
import {
  addons,
  business,
  getAddon,
  getService,
  type AddonId,
  type ServiceId,
} from "./business";

export const TIMEZONE = business.hours.timezone;

/** 2-hour arrival windows, 7:00 AM through 11:00 PM (business hours are 7 AM–midnight daily). */
export const SLOT_HOURS = [7, 9, 11, 13, 15, 17, 19, 21] as const;
export type SlotHour = (typeof SLOT_HOURS)[number];
export const SLOT_LENGTH_HOURS = 2;

export type SlotReason = "booked" | "blocked" | "past";
export type SlotAvailability = {
  slotStart: SlotHour;
  available: boolean;
  reason: SlotReason | null;
};
export type DayAvailability = { date: string; slots: SlotAvailability[] };

export const BOOKING_STATUSES = [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
  "declined",
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

/** Shape of the add-on line items saved in bookings.addons (jsonb). */
export type StoredAddon = {
  id: AddonId;
  name: string;
  qty: number;
  unit: string;
  unitPriceCents: number;
  lineTotalCents: number;
};

/** A row of public.bookings. */
export type BookingRow = {
  id: string;
  reference: string;
  status: BookingStatus;
  service_id: ServiceId;
  rooms: number;
  addons: StoredAddon[];
  total_cents: number;
  service_date: string;
  slot_start: SlotHour;
  customer_name: string;
  phone: string;
  email: string;
  street: string;
  unit: string | null;
  city: string;
  zip: string;
  notes: string | null;
  owner_notes: string | null;
  status_changed_by: string | null;
  created_at: string;
  updated_at: string;
};

export type BlockRow = {
  id: string;
  block_date: string;
  slot_start: SlotHour | null;
  reason: string | null;
  created_by: string | null;
  created_at: string;
};

/* -------------------------------------------------------------------------- */
/* Formatting                                                                  */
/* -------------------------------------------------------------------------- */

export function formatMoney(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  const dollars = Math.floor(abs / 100);
  const remainder = abs % 100;
  const suffix = remainder === 0 ? "" : `.${String(remainder).padStart(2, "0")}`;
  return `${sign}$${dollars.toLocaleString("en-US")}${suffix}`;
}

export function phoneDigits(value: string): string {
  return value.replace(/\D/g, "");
}

export function formatPhoneDisplay(value: string): string {
  const digits = phoneDigits(value);
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return value.trim();
}

export function telHref(value: string): string {
  const digits = phoneDigits(value);
  return digits.length === 10 ? `tel:+1${digits}` : `tel:+${digits}`;
}

function formatTime(hour24: number): { text: string; suffix: "AM" | "PM" } {
  const hour = ((hour24 % 24) + 24) % 24;
  const suffix = hour < 12 ? "AM" : "PM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return { text: `${hour12}:00`, suffix };
}

export function slotLabel(slotStart: number): string {
  const start = formatTime(slotStart);
  const end = formatTime(slotStart + SLOT_LENGTH_HOURS);
  return start.suffix === end.suffix
    ? `${start.text}–${end.text} ${start.suffix}`
    : `${start.text} ${start.suffix}–${end.text} ${end.suffix}`;
}

/* -------------------------------------------------------------------------- */
/* Dates (always in the business time zone, America/Chicago)                  */
/* -------------------------------------------------------------------------- */

export function centralNow(): DateTime {
  return DateTime.now().setZone(TIMEZONE);
}

export function todayCentral(): string {
  return centralNow().toISODate() as string;
}

export function maxBookingDate(): string {
  return centralNow()
    .plus({ days: business.booking.maxAdvanceDays })
    .toISODate() as string;
}

export function addDaysCentral(date: string, days: number): string {
  return DateTime.fromISO(date, { zone: TIMEZONE })
    .plus({ days })
    .toISODate() as string;
}

export function upcomingDates(count: number, startDate = todayCentral()): string[] {
  return Array.from({ length: count }, (_, index) => addDaysCentral(startDate, index));
}

export function isValidIsoDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = DateTime.fromISO(date, { zone: TIMEZONE });
  return parsed.isValid && parsed.toISODate() === date;
}

export type DateCheck =
  | { ok: true }
  | { ok: false; reason: "format" | "past" | "too_far" };

export function checkBookingDate(date: string, now: DateTime = centralNow()): DateCheck {
  if (!isValidIsoDate(date)) return { ok: false, reason: "format" };
  const day = DateTime.fromISO(date, { zone: TIMEZONE }).startOf("day");
  const today = now.startOf("day");
  if (day < today) return { ok: false, reason: "past" };
  if (day > today.plus({ days: business.booking.maxAdvanceDays })) {
    return { ok: false, reason: "too_far" };
  }
  return { ok: true };
}

export function slotStartDateTime(date: string, slotStart: number): DateTime {
  return DateTime.fromISO(date, { zone: TIMEZONE }).set({
    hour: slotStart,
    minute: 0,
    second: 0,
    millisecond: 0,
  });
}

export function slotEndDateTime(date: string, slotStart: number): DateTime {
  return slotStartDateTime(date, slotStart).plus({ hours: SLOT_LENGTH_HOURS });
}

export function isSlotTooSoon(
  date: string,
  slotStart: number,
  now: DateTime = centralNow(),
): boolean {
  return (
    slotStartDateTime(date, slotStart) <=
    now.plus({ minutes: business.booking.minLeadMinutes })
  );
}

/** "Monday, December 28, 2026" */
export function formatServiceDate(
  date: string,
  options: { weekday?: boolean; year?: boolean } = {},
): string {
  const { weekday = true, year = true } = options;
  const dt = DateTime.fromISO(date, { zone: TIMEZONE });
  if (weekday) return dt.toFormat(year ? "cccc, LLLL d, yyyy" : "cccc, LLLL d");
  return dt.toFormat(year ? "LLL d, yyyy" : "LLL d");
}

/** "Mon, Dec 28" */
export function formatShortDate(date: string): string {
  return DateTime.fromISO(date, { zone: TIMEZONE }).toFormat("ccc, LLL d");
}

/** "Mon, Dec 28, 2026" */
export function formatMediumDate(date: string): string {
  return DateTime.fromISO(date, { zone: TIMEZONE }).toFormat("ccc, LLL d, yyyy");
}

/** Formats a timestamptz for display in Central Time, e.g. "Dec 26, 2026 · 3:12 PM". */
export function formatCentralDateTime(iso: string): string {
  return DateTime.fromISO(iso)
    .setZone(TIMEZONE)
    .toFormat("LLL d, yyyy · h:mm a");
}

/* -------------------------------------------------------------------------- */
/* Pricing                                                                     */
/* -------------------------------------------------------------------------- */

export class QuoteError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "QuoteError";
  }
}

export type QuoteAddonInput = { id: AddonId; qty: number };

export type QuoteInput = {
  serviceId: ServiceId;
  rooms: number;
  addons: readonly QuoteAddonInput[];
};

export type Quote = {
  serviceId: ServiceId;
  serviceName: string;
  serviceDetail: string;
  rooms: number;
  serviceTotalCents: number;
  addonLines: StoredAddon[];
  addonTotalCents: number;
  totalCents: number;
};

/**
 * Server-authoritative price calculation. The booking form uses the same
 * function for its live estimate; the API always recomputes before saving.
 */
export function computeQuote(input: QuoteInput): Quote {
  const service = getService(input.serviceId);
  if (!service) throw new QuoteError("Please choose a service.");

  let rooms: number;
  let serviceTotalCents: number;
  let serviceDetail: string;

  if (service.pricing === "flat") {
    rooms = service.includesRooms;
    serviceTotalCents = service.priceCents;
    serviceDetail = `Up to ${service.includesRooms} rooms · flat rate`;
  } else {
    rooms = input.rooms;
    if (!Number.isInteger(rooms) || rooms < service.minRooms) {
      throw new QuoteError(
        `Room-based packages require at least ${service.minRooms} rooms.`,
      );
    }
    if (rooms > service.maxRooms) {
      throw new QuoteError(
        `For more than ${service.maxRooms} rooms, please call or email us for a custom quote.`,
      );
    }
    serviceTotalCents = service.priceCents * rooms;
    serviceDetail = `${rooms} ${rooms === 1 ? "room" : "rooms"} × ${formatMoney(service.priceCents)}`;
  }

  const qtyById = new Map<AddonId, number>();
  for (const line of input.addons) {
    if (!Number.isInteger(line.qty) || line.qty < 0) {
      throw new QuoteError("Add-on quantities must be whole numbers.");
    }
    const addon = getAddon(line.id);
    if (!addon) throw new QuoteError("One of the selected add-ons isn't available.");
    const nextQty = (qtyById.get(addon.id) ?? 0) + line.qty;
    if (nextQty > addon.maxQty) {
      throw new QuoteError(
        `You can add up to ${addon.maxQty} of ${addon.name.toLowerCase()}.`,
      );
    }
    qtyById.set(addon.id, nextQty);
  }

  const addonLines: StoredAddon[] = [];
  for (const addon of addons) {
    const qty = qtyById.get(addon.id) ?? 0;
    if (qty === 0) continue;
    addonLines.push({
      id: addon.id,
      name: addon.name,
      qty,
      unit: addon.unit,
      unitPriceCents: addon.priceCents,
      lineTotalCents: qty * addon.priceCents,
    });
  }

  const addonTotalCents = addonLines.reduce((sum, line) => sum + line.lineTotalCents, 0);

  return {
    serviceId: service.id,
    serviceName: service.name,
    serviceDetail,
    rooms,
    serviceTotalCents,
    addonLines,
    addonTotalCents,
    totalCents: serviceTotalCents + addonTotalCents,
  };
}

/** Safely reads a jsonb add-ons column coming back from Postgres. */
export function parseStoredAddons(value: unknown): StoredAddon[] {
  if (!Array.isArray(value)) return [];
  const lines: StoredAddon[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    if (
      typeof record.name !== "string" ||
      typeof record.qty !== "number" ||
      typeof record.lineTotalCents !== "number"
    ) {
      continue;
    }
    lines.push({
      id: (typeof record.id === "string" ? record.id : "unknown") as AddonId,
      name: record.name,
      qty: record.qty,
      unit: typeof record.unit === "string" ? record.unit : "",
      unitPriceCents:
        typeof record.unitPriceCents === "number" ? record.unitPriceCents : 0,
      lineTotalCents: record.lineTotalCents,
    });
  }
  return lines;
}

/** Normalizes a raw database row into BookingRow. */
export function toBookingRow(row: Record<string, unknown>): BookingRow {
  return {
    id: String(row.id),
    reference: String(row.reference),
    status: row.status as BookingStatus,
    service_id: row.service_id as ServiceId,
    rooms: Number(row.rooms),
    addons: parseStoredAddons(row.addons),
    total_cents: Number(row.total_cents),
    service_date: String(row.service_date),
    slot_start: Number(row.slot_start) as SlotHour,
    customer_name: String(row.customer_name),
    phone: String(row.phone),
    email: String(row.email),
    street: String(row.street),
    unit: row.unit === null || row.unit === undefined ? null : String(row.unit),
    city: String(row.city),
    zip: String(row.zip),
    notes: row.notes === null || row.notes === undefined ? null : String(row.notes),
    owner_notes:
      row.owner_notes === null || row.owner_notes === undefined
        ? null
        : String(row.owner_notes),
    status_changed_by:
      row.status_changed_by === null || row.status_changed_by === undefined
        ? null
        : String(row.status_changed_by),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}
