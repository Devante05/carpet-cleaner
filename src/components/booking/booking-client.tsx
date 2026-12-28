"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  addons as addonCatalog,
  business,
  services,
  type AddonId,
  type ServiceId,
} from "@/lib/business";
import {
  computeQuote,
  formatMoney,
  formatPhoneDisplay,
  formatServiceDate,
  formatShortDate,
  maxBookingDate,
  phoneDigits,
  slotLabel,
  todayCentral,
  upcomingDates,
  type DayAvailability,
  type SlotAvailability,
} from "@/lib/booking";
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckIcon,
  HouseIcon,
  LayersIcon,
  LoaderIcon,
  MailIcon,
  MinusIcon,
  PhoneIcon,
  PlusIcon,
  SparkleIcon,
} from "@/components/icons";

/* -------------------------------------------------------------------------- */
/* Types & constants                                                           */
/* -------------------------------------------------------------------------- */

type FormFields = {
  name: string;
  phone: string;
  email: string;
  street: string;
  unit: string;
  city: string;
  zip: string;
  notes: string;
  company: string;
};

const EMPTY_FIELDS: FormFields = {
  name: "",
  phone: "",
  email: "",
  street: "",
  unit: "",
  city: "Austin",
  zip: "",
  notes: "",
  company: "",
};

const EMPTY_ADDONS: Record<AddonId, number> = {
  pet_odor: 0,
  stain: 0,
  stairs: 0,
  hallway: 0,
  walkin_closet: 0,
};

const SERVICE_ICONS: Record<ServiceId, typeof SparkleIcon> = {
  standard: SparkleIcon,
  deep: LayersIcon,
  whole_home: HouseIcon,
};

type AvailabilityState = {
  date: string;
  round: number;
  status: "ready" | "error";
  slots: SlotAvailability[];
  message?: string;
};

type BookingIssue = { path: string; message: string };

type CreateBookingResponse =
  | {
      ok: true;
      reference: string;
      quote: { totalCents: number; serviceName: string; serviceDetail: string };
      serviceDate: string;
      slotStart: number;
      confirmationEmailSent: boolean;
    }
  | {
      ok: false;
      code: string;
      message: string;
      issues?: BookingIssue[];
    };

type BookingSuccess = {
  reference: string;
  date: string;
  slotStart: number;
  totalCents: number;
  serviceName: string;
  serviceDetail: string;
  emailSent: boolean;
  email: string;
  phone: string;
};

const inputClass =
  "w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm text-ink-900 shadow-sm placeholder:text-ink-500/45 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20";
const labelClass = "mb-1.5 block text-sm font-medium text-ink-700";

/* -------------------------------------------------------------------------- */
/* Entry point                                                                 */
/* -------------------------------------------------------------------------- */

export function BookingClient({
  enabled,
  initialService,
}: {
  enabled: boolean;
  initialService?: ServiceId;
}) {
  if (!enabled) return <BookingUnavailable />;
  return <BookingForm initialService={initialService ?? "standard"} />;
}

/* -------------------------------------------------------------------------- */
/* Booking form                                                                */
/* -------------------------------------------------------------------------- */

function BookingForm({ initialService }: { initialService: ServiceId }) {
  const [today] = useState(() => todayCentral());
  const [serviceId, setServiceId] = useState<ServiceId>(initialService);
  const [rooms, setRooms] = useState<number>(business.booking.minRooms);
  const [addonQty, setAddonQty] = useState<Record<AddonId, number>>(EMPTY_ADDONS);
  const [date, setDate] = useState<string>(() => upcomingDates(2)[1]);
  const [slotStart, setSlotStart] = useState<number | null>(null);
  const [availability, setAvailability] = useState<AvailabilityState | null>(null);
  const [availabilityRound, setAvailabilityRound] = useState(0);
  const [fields, setFields] = useState<FormFields>(EMPTY_FIELDS);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [issues, setIssues] = useState<BookingIssue[]>([]);
  const [success, setSuccess] = useState<BookingSuccess | null>(null);
  const topRef = useRef<HTMLDivElement | null>(null);
  const mountedRef = useRef(false);

  // After submitting or resetting, the form/success panel swaps in place.
  // Bring the new content into view once it has rendered.
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [success]);

  const quickDates = useMemo(() => upcomingDates(7, today), [today]);
  const selectedService = services.find((service) => service.id === serviceId)!;
  const lastBookableDate = useMemo(() => maxBookingDate(), []);

  const quote = useMemo(() => {
    try {
      return computeQuote({
        serviceId,
        rooms,
        addons: addonCatalog.map((addon) => ({
          id: addon.id,
          qty: addonQty[addon.id],
        })),
      });
    } catch {
      return null;
    }
  }, [serviceId, rooms, addonQty]);

  // Load arrival windows whenever the date (or a forced refresh) changes.
  useEffect(() => {
    if (!date) return;
    const controller = new AbortController();
    const round = availabilityRound;

    (async () => {
      try {
        const response = await fetch(
          `/api/availability?date=${encodeURIComponent(date)}`,
          { signal: controller.signal, cache: "no-store" },
        );
        const payload = (await response.json().catch(() => null)) as
          | (DayAvailability & { message?: string })
          | null;
        if (!response.ok || !payload || !Array.isArray(payload.slots)) {
          throw new Error(
            payload?.message ?? "We couldn't load available times. Please try again.",
          );
        }
        if (controller.signal.aborted) return;
        const slots = payload.slots;
        setAvailability({ date, round, status: "ready", slots });
        setSlotStart((previous) =>
          previous !== null &&
          slots.some((slot) => slot.slotStart === previous && slot.available)
            ? previous
            : null,
        );
      } catch (error) {
        if (controller.signal.aborted) return;
        setAvailability({
          date,
          round,
          status: "error",
          slots: [],
          message:
            error instanceof Error
              ? error.message
              : "We couldn't load available times. Please try again.",
        });
      }
    })();

    return () => controller.abort();
  }, [date, availabilityRound]);

  const currentAvailability =
    availability && availability.date === date && availability.round === availabilityRound
      ? availability
      : null;
  const loadingSlots = currentAvailability === null;

  function scrollToTop() {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function chooseDate(nextDate: string) {
    setDate(nextDate);
    setSlotStart(null);
    setIssues([]);
  }

  function updateField<K extends keyof FormFields>(key: K, value: FormFields[K]) {
    setFields((previous) => ({ ...previous, [key]: value }));
    if (submitError || issues.length > 0) {
      setSubmitError(null);
      setIssues([]);
    }
  }

  function validateFields(): string[] {
    const errors: string[] = [];
    if (fields.name.trim().length < 2) errors.push("Enter your name.");
    const digits = phoneDigits(fields.phone);
    if (digits.length < 10 || digits.length > 15) {
      errors.push("Enter a valid phone number.");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fields.email.trim())) {
      errors.push("Enter a valid email address.");
    }
    if (fields.street.trim().length < 4) errors.push("Enter your street address.");
    if (fields.city.trim().length < 2) errors.push("Enter your city.");
    const zip = fields.zip.trim();
    if (!/^\d{5}$/.test(zip)) {
      errors.push("Enter a 5-digit ZIP code.");
    } else if (!(business.serviceArea.zips as readonly string[]).includes(zip)) {
      errors.push(
        `We don't currently serve ZIP ${zip}. Our service area is ${business.serviceArea.radiusMiles} miles around ${business.serviceArea.baseZip} — call ${business.phone.display} if you're not sure.`,
      );
    }
    if (!date) errors.push("Choose a date.");
    if (slotStart === null) errors.push("Choose an available arrival window.");
    if (!quote) errors.push("Please choose a valid service.");
    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitError(null);
    setIssues([]);

    const validationErrors = validateFields();
    if (validationErrors.length > 0 || !quote || slotStart === null) {
      setSubmitError(validationErrors[0] ?? "Please complete the form.");
      setIssues(validationErrors.map((message) => ({ path: "", message })));
      scrollToTop();
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId,
          rooms: quote.rooms,
          addons: addonCatalog.map((addon) => ({
            id: addon.id,
            qty: addonQty[addon.id],
          })),
          date,
          slotStart,
          customer: {
            name: fields.name.trim(),
            phone: fields.phone.trim(),
            email: fields.email.trim(),
          },
          address: {
            street: fields.street.trim(),
            unit: fields.unit.trim(),
            city: fields.city.trim(),
            zip: fields.zip.trim(),
          },
          notes: fields.notes.trim(),
          company: fields.company,
        }),
      });
      const payload = (await response.json().catch(() => null)) as
        | CreateBookingResponse
        | null;

      if (!response.ok || !payload || !payload.ok) {
        const failure = payload && !payload.ok ? payload : null;
        setSubmitError(
          failure?.message ??
            `We couldn't send your request. Please try again or call ${business.phone.display}.`,
        );
        setIssues(failure?.issues ?? []);
        if (
          failure &&
          (failure.code === "slot_taken" || failure.code === "slot_unavailable")
        ) {
          setSlotStart(null);
          setAvailabilityRound((round) => round + 1);
        }
        scrollToTop();
        return;
      }

      setSuccess({
        reference: payload.reference,
        date: payload.serviceDate,
        slotStart: payload.slotStart,
        totalCents: payload.quote.totalCents,
        serviceName: payload.quote.serviceName,
        serviceDetail: payload.quote.serviceDetail,
        emailSent: payload.confirmationEmailSent,
        email: fields.email.trim().toLowerCase(),
        phone: fields.phone.trim(),
      });
      scrollToTop();
    } catch (error) {
      console.error(error);
      setSubmitError(
        `We couldn't send your request. Check your connection and try again, or call ${business.phone.display}.`,
      );
      scrollToTop();
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setSuccess(null);
    setServiceId(initialService);
    setRooms(business.booking.minRooms);
    setAddonQty(EMPTY_ADDONS);
    setSlotStart(null);
    setDate(upcomingDates(2, today)[1]);
    setFields(EMPTY_FIELDS);
    setSubmitError(null);
    setIssues([]);
    setAvailabilityRound((round) => round + 1);
    scrollToTop();
  }

  if (success) {
    return (
      <div ref={topRef} className="scroll-mt-24">
        <SuccessPanel success={success} onReset={handleReset} />
      </div>
    );
  }

  const zipValue = fields.zip.trim();
  const zipComplete = /^\d{5}$/.test(zipValue);
  const zipInArea =
    zipComplete && (business.serviceArea.zips as readonly string[]).includes(zipValue);
  const roomTotal = quote?.serviceTotalCents ?? 0;

  return (
    <div ref={topRef} className="scroll-mt-24">
      <form
        id="booking-form"
        noValidate
        onSubmit={handleSubmit}
        className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start"
      >
        <div className="space-y-6">
          {submitError ? (
            <div
              role="alert"
              className="rounded-2xl border border-brand-100 bg-brand-50 px-5 py-4 text-sm text-brand-700"
            >
              <p className="font-semibold">{submitError}</p>
              {issues.length > 1 ? (
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {issues.map((issue, index) => (
                    <li key={`${issue.path}-${index}`}>{issue.message}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}

          {/* Step 1 — Service */}
          <StepCard step={1} title="Choose your service">
            <fieldset>
              <legend className="sr-only">Service</legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {services.map((service) => {
                  const Icon = SERVICE_ICONS[service.id];
                  const selected = serviceId === service.id;
                  return (
                    <label
                      key={service.id}
                      className={`relative flex cursor-pointer flex-col rounded-2xl border p-4 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-600 has-[:focus-visible]:ring-offset-2 ${
                        selected
                          ? "border-brand-600 bg-brand-50/60 ring-2 ring-brand-600/15"
                          : "border-cream-200 bg-white hover:border-cream-300 hover:bg-cream-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="service"
                        value={service.id}
                        checked={selected}
                        onChange={() => setServiceId(service.id)}
                        className="sr-only"
                      />
                      <span className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${
                            selected
                              ? "bg-brand-600 text-white"
                              : "bg-brand-50 text-brand-600"
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        {selected ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700">
                            <CheckIcon className="h-3.5 w-3.5" />
                            Selected
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-3 text-sm font-semibold text-ink-900">
                        {service.name}
                      </span>
                      <span className="mt-1 text-xs leading-relaxed text-ink-500">
                        {service.tag}
                      </span>
                      <span className="mt-3 flex items-baseline gap-1.5">
                        <span className="font-display text-3xl leading-none text-ink-900">
                          {service.priceLabel}
                        </span>
                        <span className="text-xs text-ink-500">{service.unit}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {selectedService.pricing === "per_room" ? (
              <div className="mt-5 flex flex-col gap-4 rounded-2xl bg-cream-100/80 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-ink-900">
                    How many rooms?
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-500">
                    {selectedService.minRooms}-room minimum · standard room up to
                    200 sq ft.{" "}
                    {rooms > selectedService.minRooms
                      ? `${rooms} rooms × ${selectedService.priceLabel} = ${formatMoney(roomTotal)}.`
                      : `Most popular: 3 rooms for ${formatMoney(roomTotal)}.`}
                  </p>
                </div>
                <QuantityStepper
                  value={rooms}
                  min={selectedService.minRooms}
                  max={selectedService.maxRooms}
                  onChange={setRooms}
                  label="rooms"
                />
              </div>
            ) : (
              <div className="mt-5 flex items-start gap-3 rounded-2xl bg-cream-100/80 p-4 text-sm text-ink-700">
                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <p>
                  Covers up to {selectedService.includesRooms} rooms for one flat
                  price of {selectedService.priceLabel}. More than{" "}
                  {selectedService.includesRooms} rooms? Choose a per-room service
                  or call us at{" "}
                  <a
                    href={business.phone.tel}
                    className="font-semibold text-brand-700 hover:underline"
                  >
                    {business.phone.display}
                  </a>
                  .
                </p>
              </div>
            )}
          </StepCard>

          {/* Step 2 — Add-ons */}
          <StepCard step={2} title="Add-ons" hint="Optional">
            <ul className="divide-y divide-cream-200">
              {addonCatalog.map((addon) => (
                <li
                  key={addon.id}
                  className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-medium text-ink-900">{addon.name}</p>
                    <p className="mt-0.5 text-xs text-ink-500">
                      {addon.priceLabel} {addon.unit || "each"}
                    </p>
                  </div>
                  <QuantityStepper
                    value={addonQty[addon.id]}
                    min={0}
                    max={addon.maxQty}
                    onChange={(next) =>
                      setAddonQty((previous) => ({ ...previous, [addon.id]: next }))
                    }
                    label={addon.name}
                  />
                </li>
              ))}
            </ul>
          </StepCard>

          {/* Step 3 — Date & arrival window */}
          <StepCard step={3} title="Date & arrival window">
            <div className="flex flex-wrap gap-2">
              {quickDates.map((day, index) => {
                const selected = date === day;
                return (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => chooseDate(day)}
                    className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                      selected
                        ? "border-ink-900 bg-ink-900 text-cream-50"
                        : "border-cream-300 bg-white text-ink-700 hover:border-ink-900/25 hover:bg-cream-50"
                    }`}
                  >
                    {index === 0
                      ? "Today"
                      : index === 1
                        ? "Tomorrow"
                        : formatShortDate(day)}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <label
                htmlFor="booking-date"
                className="inline-flex items-center gap-2 text-sm font-medium text-ink-700"
              >
                <CalendarIcon className="h-4 w-4 text-brand-600" />
                Or pick another date
              </label>
              <input
                id="booking-date"
                type="date"
                value={date}
                min={today}
                max={lastBookableDate}
                onChange={(event) => chooseDate(event.target.value)}
                className="rounded-xl border border-cream-300 bg-white px-3.5 py-2 text-sm text-ink-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-500">
                Available arrival windows ·{" "}
                <span className="text-ink-700">
                  {date ? formatServiceDate(date, { year: false }) : "—"}
                </span>
              </p>

              {loadingSlots ? (
                <div
                  className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4"
                  aria-hidden="true"
                >
                  {Array.from({ length: 8 }, (_, index) => (
                    <div
                      key={index}
                      className="h-[52px] animate-pulse rounded-xl bg-cream-100"
                    />
                  ))}
                </div>
              ) : currentAvailability.status === "error" ? (
                <div className="mt-3 rounded-2xl border border-cream-200 bg-cream-50 p-4 text-sm text-ink-700">
                  <p>{currentAvailability.message}</p>
                  <button
                    type="button"
                    onClick={() => setAvailabilityRound((round) => round + 1)}
                    className="mt-3 inline-flex items-center rounded-full border border-cream-300 bg-white px-4 py-2 text-xs font-semibold text-ink-900 transition hover:bg-cream-100"
                  >
                    Try again
                  </button>
                </div>
              ) : (
                <>
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {currentAvailability.slots.map((slot) => {
                      const selected = slotStart === slot.slotStart;
                      const reasonLabel =
                        slot.reason === "booked"
                          ? "Booked"
                          : slot.reason === "blocked"
                            ? "Unavailable"
                            : slot.reason === "past"
                              ? "Too soon"
                              : null;
                      return (
                        <button
                          key={slot.slotStart}
                          type="button"
                          disabled={!slot.available}
                          aria-pressed={selected}
                          onClick={() => setSlotStart(slot.slotStart)}
                          className={`rounded-xl border px-2 py-2.5 text-center transition ${
                            selected
                              ? "border-brand-600 bg-brand-600 text-white shadow-sm shadow-brand-600/25"
                              : slot.available
                                ? "border-cream-300 bg-white text-ink-900 hover:border-brand-500 hover:bg-brand-50"
                                : "cursor-not-allowed border-cream-200 bg-cream-100/70 text-ink-500/60"
                          }`}
                        >
                          <span className="block text-xs font-semibold sm:text-sm">
                            {slotLabel(slot.slotStart)}
                          </span>
                          {reasonLabel ? (
                            <span className="mt-0.5 block text-[0.65rem] font-medium uppercase tracking-wide">
                              {reasonLabel}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                  {currentAvailability.slots.every((slot) => !slot.available) ? (
                    <p className="mt-3 text-sm text-ink-500">
                      No arrival windows are left on this date — try another day
                      or call us at{" "}
                      <a
                        href={business.phone.tel}
                        className="font-semibold text-brand-700 hover:underline"
                      >
                        {business.phone.display}
                      </a>
                      .
                    </p>
                  ) : (
                    <p className="mt-3 text-xs leading-relaxed text-ink-500">
                      Each window is a 2-hour arrival range. We&apos;ll confirm your
                      exact arrival time before the appointment.
                    </p>
                  )}
                </>
              )}
            </div>
          </StepCard>

          {/* Step 4 — Details */}
          <StepCard step={4} title="Your details">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="booking-name" className={labelClass}>
                  Full name
                </label>
                <input
                  id="booking-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={fields.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  placeholder="Jordan Smith"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="booking-phone" className={labelClass}>
                  Phone
                </label>
                <input
                  id="booking-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  value={fields.phone}
                  onChange={(event) => updateField("phone", event.target.value)}
                  placeholder="(512) 555-0123"
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="booking-email" className={labelClass}>
                  Email
                </label>
                <input
                  id="booking-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  value={fields.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                />
                <p className="mt-1.5 text-xs text-ink-500">
                  We send your booking confirmation and updates here.
                </p>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="booking-street" className={labelClass}>
                  Street address
                </label>
                <input
                  id="booking-street"
                  name="street"
                  type="text"
                  autoComplete="street-address"
                  required
                  value={fields.street}
                  onChange={(event) => updateField("street", event.target.value)}
                  placeholder="1234 Elm Street"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="booking-unit" className={labelClass}>
                  Apt / unit <span className="font-normal text-ink-500">(optional)</span>
                </label>
                <input
                  id="booking-unit"
                  name="unit"
                  type="text"
                  autoComplete="address-line2"
                  value={fields.unit}
                  onChange={(event) => updateField("unit", event.target.value)}
                  placeholder="Apt 5"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="booking-city" className={labelClass}>
                  City
                </label>
                <input
                  id="booking-city"
                  name="city"
                  type="text"
                  autoComplete="address-level2"
                  required
                  value={fields.city}
                  onChange={(event) => updateField("city", event.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="booking-zip" className={labelClass}>
                  ZIP code
                </label>
                <input
                  id="booking-zip"
                  name="zip"
                  type="text"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={5}
                  required
                  value={fields.zip}
                  onChange={(event) =>
                    updateField(
                      "zip",
                      event.target.value.replace(/\D/g, "").slice(0, 5),
                    )
                  }
                  placeholder="78723"
                  aria-describedby="booking-zip-hint"
                  className={inputClass}
                />
                {zipComplete ? (
                  zipInArea ? (
                    <p
                      id="booking-zip-hint"
                      className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700"
                    >
                      <CheckIcon className="h-3.5 w-3.5" />
                      {zipValue} is in our service area.
                    </p>
                  ) : (
                    <p
                      id="booking-zip-hint"
                      className="mt-1.5 text-xs font-medium text-brand-700"
                    >
                      {zipValue} is outside our {business.serviceArea.radiusMiles}-mile
                      radius. Call us and we&apos;ll see what we can do.
                    </p>
                  )
                ) : (
                  <p id="booking-zip-hint" className="mt-1.5 text-xs text-ink-500">
                    We serve {business.serviceArea.city}, {business.serviceArea.state}{" "}
                    within {business.serviceArea.radiusMiles} miles of{" "}
                    {business.serviceArea.baseZip}.
                  </p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="booking-notes" className={labelClass}>
                  Anything we should know?{" "}
                  <span className="font-normal text-ink-500">(optional)</span>
                </label>
                <textarea
                  id="booking-notes"
                  name="notes"
                  rows={3}
                  maxLength={800}
                  value={fields.notes}
                  onChange={(event) => updateField("notes", event.target.value)}
                  placeholder="Pets, parking, specific stains, or access notes."
                  className={`${inputClass} resize-y`}
                />
              </div>

              {/* Honeypot — hidden from people, tempting to bots. */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="booking-company">Company</label>
                <input
                  id="booking-company"
                  name="company"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={fields.company}
                  onChange={(event) => updateField("company", event.target.value)}
                />
              </div>
            </div>
          </StepCard>
        </div>

        {/* Estimate summary */}
        <aside className="lg:sticky lg:top-24">
          <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-500">
              Your estimate
            </p>

            {quote ? (
              <>
                <div className="mt-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-ink-900">
                      {quote.serviceName}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-500">
                      {quote.serviceDetail}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold tabular-nums text-ink-900">
                    {formatMoney(quote.serviceTotalCents)}
                  </p>
                </div>

                {quote.addonLines.length > 0 ? (
                  <ul className="mt-3 space-y-2 border-t border-cream-200 pt-3">
                    {quote.addonLines.map((line) => (
                      <li
                        key={line.id}
                        className="flex items-start justify-between gap-3 text-sm"
                      >
                        <span className="text-ink-700">
                          {line.name}{" "}
                          <span className="text-ink-500">× {line.qty}</span>
                        </span>
                        <span className="shrink-0 tabular-nums text-ink-900">
                          {formatMoney(line.lineTotalCents)}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-cream-200 pt-4">
                  <span className="text-sm font-semibold text-ink-900">
                    Estimated total
                  </span>
                  <span className="font-display text-4xl leading-none text-ink-900">
                    {formatMoney(quote.totalCents)}
                  </span>
                </div>

                <dl className="mt-4 space-y-1.5 text-xs text-ink-500">
                  <div className="flex justify-between gap-3">
                    <dt>Date</dt>
                    <dd className="font-medium text-ink-700">
                      {date ? formatServiceDate(date, { year: false }) : "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt>Arrival window</dt>
                    <dd className="font-medium text-ink-700">
                      {slotStart !== null ? slotLabel(slotStart) : "Choose a time"}
                    </dd>
                  </div>
                </dl>
              </>
            ) : (
              <p className="mt-4 text-sm text-ink-500">
                Choose a service to see your estimate.
              </p>
            )}

            <button
              type="submit"
              form="booking-form"
              disabled={submitting}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <LoaderIcon className="h-4 w-4" />
                  Sending request…
                </>
              ) : (
                <>
                  Request booking
                  <ArrowRightIcon className="h-4 w-4" />
                </>
              )}
            </button>
            <p className="mt-3 text-center text-xs leading-relaxed text-ink-500">
              No payment needed to request. We&apos;ll confirm your appointment by
              phone or email.
            </p>
            <p className="mt-2 text-center text-xs leading-relaxed text-ink-500">
              {business.paymentTerms}
            </p>
          </div>

          <div className="mt-4 rounded-2xl border border-cream-200 bg-cream-100/70 p-4">
            <p className="text-sm font-semibold text-ink-900">Prefer to talk?</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-500">
              We answer the phone {business.hours.short}.
            </p>
            <a
              href={business.phone.tel}
              className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:underline"
            >
              <PhoneIcon className="h-4 w-4" />
              {business.phone.display}
            </a>
          </div>
        </aside>
      </form>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Shared pieces                                                               */
/* -------------------------------------------------------------------------- */

function StepCard({
  step,
  title,
  hint,
  children,
}: {
  step: number;
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm sm:p-7">
      <div className="flex items-center gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink-900 font-display text-lg leading-none text-cream-50">
          {step}
        </span>
        <h2 className="text-lg font-semibold tracking-tight text-ink-900">
          {title}
        </h2>
        {hint ? (
          <span className="ml-auto rounded-full bg-cream-100 px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-ink-500">
            {hint}
          </span>
        ) : null}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function QuantityStepper({
  value,
  min,
  max,
  onChange,
  label,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
  label: string;
}) {
  return (
    <div className="inline-flex shrink-0 items-center rounded-full border border-cream-300 bg-white p-1">
      <button
        type="button"
        aria-label={`Decrease ${label}`}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className="flex h-8 w-8 items-center justify-center rounded-full text-ink-700 transition hover:bg-cream-100 disabled:cursor-not-allowed disabled:opacity-35"
      >
        <MinusIcon className="h-4 w-4" />
      </button>
      <span
        aria-live="polite"
        className="w-8 text-center text-sm font-semibold tabular-nums text-ink-900"
      >
        {value}
      </span>
      <button
        type="button"
        aria-label={`Increase ${label}`}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className="flex h-8 w-8 items-center justify-center rounded-full text-ink-700 transition hover:bg-cream-100 disabled:cursor-not-allowed disabled:opacity-35"
      >
        <PlusIcon className="h-4 w-4" />
      </button>
    </div>
  );
}

function SuccessPanel({
  success,
  onReset,
}: {
  success: BookingSuccess;
  onReset: () => void;
}) {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-3xl border border-cream-200 bg-white p-7 shadow-sm sm:p-10">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckIcon className="h-6 w-6" />
        </span>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
          Request received
        </p>
        <h2 className="mt-2 font-display text-4xl tracking-tight text-ink-900 sm:text-5xl">
          Your cleaning request is in.
        </h2>
        <p className="mt-4 leading-relaxed text-ink-700">
          {success.emailSent ? (
            <>
              We&apos;ve emailed a confirmation to{" "}
              <span className="font-semibold text-ink-900">{success.email}</span>.{" "}
            </>
          ) : null}
          Your arrival window is reserved once we confirm it — we&apos;ll contact
          you at{" "}
          <span className="font-semibold text-ink-900">
            {formatPhoneDisplay(success.phone)}
          </span>{" "}
          to confirm your appointment.
        </p>

        <div className="mt-6 rounded-2xl bg-cream-100/80 px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-500">
            Reference
          </p>
          <p className="mt-1 font-mono text-xl font-semibold tracking-wide text-ink-900">
            {success.reference}
          </p>
        </div>

        <dl className="mt-6 divide-y divide-cream-200 border-y border-cream-200 text-sm">
          <SummaryRow
            label="Service"
            value={`${success.serviceName} — ${success.serviceDetail}`}
          />
          <SummaryRow label="Date" value={formatServiceDate(success.date)} />
          <SummaryRow label="Arrival window" value={slotLabel(success.slotStart)} />
          <SummaryRow label="Estimated total" value={formatMoney(success.totalCents)} />
        </dl>

        <p className="mt-5 text-sm leading-relaxed text-ink-500">
          {business.paymentTerms}
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700"
          >
            Book another cleaning
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-cream-300 bg-white px-6 py-3 text-sm font-semibold text-ink-900 transition hover:bg-cream-100"
          >
            Back to home
          </Link>
        </div>

        <p className="mt-6 text-sm text-ink-500">
          Need to change something? Call{" "}
          <a
            href={business.phone.tel}
            className="font-semibold text-brand-700 hover:underline"
          >
            {business.phone.display}
          </a>
          .
        </p>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-2.5">
      <dt className="text-ink-500">{label}</dt>
      <dd className="text-right font-medium text-ink-900">{value}</dd>
    </div>
  );
}

function BookingUnavailable() {
  const { radiusMiles, baseZip, city, state } = business.serviceArea;
  const mailto = `mailto:${business.email}?subject=${encodeURIComponent("Carpet cleaning booking request")}`;

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-cream-200 bg-white p-8 shadow-sm sm:p-10">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
        <PhoneIcon className="h-6 w-6" />
      </span>
      <h2 className="mt-5 font-display text-3xl tracking-tight text-ink-900 sm:text-4xl">
        Book by phone or email for now
      </h2>
      <p className="mt-3 max-w-xl leading-relaxed text-ink-700">
        Online booking isn&apos;t available at the moment. Call or email us and
        we&apos;ll get your cleaning scheduled — we&apos;re happy to answer
        questions about pricing and add-ons too.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href={business.phone.tel}
          className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700"
        >
          <PhoneIcon className="h-4 w-4" />
          Call {business.phone.display}
        </a>
        <a
          href={mailto}
          className="inline-flex items-center gap-2 rounded-full border border-cream-300 bg-white px-6 py-3.5 text-sm font-semibold text-ink-900 transition hover:bg-cream-100"
        >
          <MailIcon className="h-4 w-4" />
          Email us
        </a>
      </div>
      <dl className="mt-8 grid gap-4 border-t border-cream-200 pt-6 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-500">
            Hours
          </dt>
          <dd className="mt-1 text-ink-900">{business.hours.summary}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-500">
            Service area
          </dt>
          <dd className="mt-1 text-ink-900">
            {city}, {state} · {radiusMiles} miles around {baseZip}
          </dd>
        </div>
      </dl>
      <Link
        href="/#pricing"
        className="mt-6 inline-flex text-sm font-semibold text-brand-700 hover:underline"
      >
        See pricing and add-ons
      </Link>
    </div>
  );
}
