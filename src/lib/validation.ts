import { z } from "zod";
import { addons, type AddonId } from "./business";
import { SLOT_HOURS, isValidIsoDate, phoneDigits } from "./booking";

const addonIds = addons.map((addon) => addon.id) as unknown as [AddonId, ...AddonId[]];

export const addonIdSchema = z.enum(addonIds);

export const bookingRequestSchema = z.object({
  serviceId: z.enum(["standard", "deep", "whole_home"], {
    message: "Please choose a service.",
  }),
  rooms: z
    .number({ message: "Choose the number of rooms." })
    .int("Choose a whole number of rooms.")
    .min(0)
    .max(20),
  addons: z
    .array(
      z.object({
        id: addonIdSchema,
        qty: z.number().int().min(0).max(50),
      }),
    )
    .max(10)
    .default([]),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date.")
    .refine(isValidIsoDate, "Choose a valid date."),
  slotStart: z
    .number()
    .int()
    .refine(
      (value) => (SLOT_HOURS as readonly number[]).includes(value),
      "Choose an available arrival window.",
    ),
  customer: z.object({
    name: z
      .string()
      .trim()
      .min(2, "Enter your name.")
      .max(100, "Name is too long."),
    phone: z
      .string()
      .trim()
      .min(10, "Enter a valid phone number.")
      .max(25, "Phone number is too long.")
      .refine((value) => {
        const digits = phoneDigits(value);
        return digits.length >= 10 && digits.length <= 15;
      }, "Enter a valid phone number."),
    email: z
      .string()
      .trim()
      .max(200, "Email is too long.")
      .refine(
        (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value),
        "Enter a valid email address.",
      )
      .transform((value) => value.toLowerCase()),
  }),
  address: z.object({
    street: z
      .string()
      .trim()
      .min(4, "Enter your street address.")
      .max(160, "Address is too long."),
    unit: z.string().trim().max(40, "Unit is too long.").optional().default(""),
    city: z
      .string()
      .trim()
      .min(2, "Enter your city.")
      .max(60, "City is too long.")
      .optional()
      .default("Austin"),
    zip: z
      .string()
      .trim()
      .regex(/^\d{5}$/, "Enter a 5-digit ZIP code."),
  }),
  notes: z.string().trim().max(800, "Please keep notes under 800 characters.").optional().default(""),
  /** Honeypot field — people never see it, so anything here is a bot. */
  company: z.string().max(0, "Submission rejected.").optional().default(""),
});

export type BookingRequestInput = z.infer<typeof bookingRequestSchema>;

export const bookingStatusUpdateSchema = z.object({
  bookingId: z.uuid(),
  status: z.enum(["confirmed", "declined", "completed", "cancelled"]),
});

export const blockInputSchema = z.object({
  blockDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date.")
    .refine(isValidIsoDate, "Choose a valid date."),
  slotStart: z
    .string()
    .optional()
    .default("")
    .refine(
      (value) =>
        value === "" || (SLOT_HOURS as readonly number[]).includes(Number(value)),
      "Choose a valid time window.",
    ),
  reason: z.string().trim().max(120, "Keep the note under 120 characters.").optional().default(""),
});

export const blockIdSchema = z.object({
  blockId: z.uuid(),
});
