"use client";

import { useActionState, useMemo, useState } from "react";
import {
  addBlockAction,
  removeBlockAction,
  signOutAction,
  updateBookingStatusAction,
} from "@/app/owner/actions";
import type { ActionState } from "@/lib/action-state";
import { getService } from "@/lib/business";
import {
  SLOT_HOURS,
  formatCentralDateTime,
  formatMediumDate,
  formatMoney,
  formatServiceDate,
  slotLabel,
  telHref,
  todayCentral,
  type BlockRow,
  type BookingRow,
  type BookingStatus,
} from "@/lib/booking";
import { CalendarIcon, CheckIcon, LoaderIcon, MailIcon, PhoneIcon } from "@/components/icons";

type Tab = "pending" | "upcoming" | "history" | "all";

const INITIAL_STATE: ActionState = { error: null };

const inputClass =
  "w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm text-ink-900 shadow-sm placeholder:text-ink-500/45 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20";
const labelClass = "mb-1.5 block text-sm font-medium text-ink-700";

const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
  declined: "Declined",
};

const STATUS_STYLES: Record<BookingStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  confirmed: "border-emerald-200 bg-emerald-50 text-emerald-800",
  completed: "border-cream-300 bg-cream-100 text-ink-700",
  cancelled: "border-cream-300 bg-cream-100 text-ink-500",
  declined: "border-brand-100 bg-brand-50 text-brand-700",
};

function byDateAsc(a: BookingRow, b: BookingRow): number {
  return (
    a.service_date.localeCompare(b.service_date) ||
    a.slot_start - b.slot_start ||
    a.created_at.localeCompare(b.created_at)
  );
}

function byDateDesc(a: BookingRow, b: BookingRow): number {
  return (
    b.service_date.localeCompare(a.service_date) ||
    b.slot_start - a.slot_start ||
    b.created_at.localeCompare(a.created_at)
  );
}

function byCreatedDesc(a: BookingRow, b: BookingRow): number {
  return b.created_at.localeCompare(a.created_at);
}

export function OwnerDashboard({
  email,
  bookings,
  blocks,
}: {
  email: string;
  bookings: BookingRow[];
  blocks: BlockRow[];
}) {
  const [today] = useState(() => todayCentral());

  const pending = useMemo(
    () => bookings.filter((booking) => booking.status === "pending").sort(byDateAsc),
    [bookings],
  );
  const upcoming = useMemo(
    () =>
      bookings
        .filter(
          (booking) =>
            booking.status === "confirmed" && booking.service_date >= today,
        )
        .sort(byDateAsc),
    [bookings, today],
  );
  const history = useMemo(
    () =>
      bookings
        .filter(
          (booking) =>
            booking.status === "completed" ||
            booking.status === "cancelled" ||
            booking.status === "declined" ||
            (booking.status === "confirmed" && booking.service_date < today),
        )
        .sort(byDateDesc),
    [bookings, today],
  );
  const allSorted = useMemo(
    () => [...bookings].sort(byCreatedDesc),
    [bookings],
  );
  const upcomingBlocks = useMemo(
    () =>
      blocks
        .filter((block) => block.block_date >= today)
        .sort(
          (a, b) =>
            a.block_date.localeCompare(b.block_date) ||
            (a.slot_start ?? -1) - (b.slot_start ?? -1),
        ),
    [blocks, today],
  );

  const completedCount = useMemo(
    () => bookings.filter((booking) => booking.status === "completed").length,
    [bookings],
  );

  const [tab, setTab] = useState<Tab>(() =>
    bookings.some((booking) => booking.status === "pending")
      ? "pending"
      : "upcoming",
  );

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: "pending", label: "Pending", count: pending.length },
    { id: "upcoming", label: "Upcoming", count: upcoming.length },
    { id: "history", label: "History", count: history.length },
    { id: "all", label: "All", count: bookings.length },
  ];

  const visibleBookings =
    tab === "pending"
      ? pending
      : tab === "upcoming"
        ? upcoming
        : tab === "history"
          ? history
          : allSorted;

  const emptyCopy: Record<Tab, string> = {
    pending: "No pending requests. New booking requests will show up here.",
    upcoming: "No confirmed cleanings on the calendar yet.",
    history: "No past bookings yet.",
    all: "No bookings yet. New requests from the website will appear here.",
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
            Owner
          </p>
          <h1 className="mt-2 font-display text-4xl tracking-tight text-ink-900 sm:text-5xl">
            Booking dashboard
          </h1>
          <p className="mt-2 text-sm text-ink-500">Signed in as {email}</p>
        </div>
        <form action={signOutAction}>
          <button
            type="submit"
            className="inline-flex items-center rounded-full border border-cream-300 bg-white px-5 py-2.5 text-sm font-semibold text-ink-900 shadow-sm transition hover:bg-cream-100"
          >
            Sign out
          </button>
        </form>
      </div>

      <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Pending requests" value={pending.length} hint="Waiting on your reply" />
        <StatCard label="Confirmed upcoming" value={upcoming.length} hint="On the calendar" />
        <StatCard label="Completed" value={completedCount} hint="All time" />
        <StatCard label="Blocked dates" value={upcomingBlocks.length} hint="Upcoming blocks" />
      </dl>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start">
        <div>
          <div
            role="tablist"
            aria-label="Booking views"
            className="flex flex-wrap gap-2"
          >
            {tabs.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    active
                      ? "border-ink-900 bg-ink-900 text-cream-50"
                      : "border-cream-300 bg-white text-ink-700 hover:bg-cream-100"
                  }`}
                >
                  {item.label}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-xs tabular-nums ${
                      active ? "bg-cream-50/15 text-cream-50" : "bg-cream-100 text-ink-500"
                    }`}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 space-y-4">
            {visibleBookings.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-cream-300 bg-white/70 p-8 text-center text-sm text-ink-500">
                {emptyCopy[tab]}
              </div>
            ) : (
              visibleBookings.map((booking) => (
                <BookingCard key={booking.id} booking={booking} />
              ))
            )}
          </div>
        </div>

        <BlockedDates blocks={upcomingBlocks} today={today} />
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: number;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm">
      <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-500">
        {label}
      </dt>
      <dd className="mt-2 font-display text-4xl leading-none text-ink-900">{value}</dd>
      <dd className="mt-1.5 text-xs text-ink-500">{hint}</dd>
    </div>
  );
}

function BookingCard({ booking }: { booking: BookingRow }) {
  const service = getService(booking.service_id);
  const serviceName = service?.name ?? booking.service_id;
  const serviceDetail =
    service?.pricing === "flat"
      ? `Up to ${service.includesRooms} rooms · flat rate`
      : `${booking.rooms} ${booking.rooms === 1 ? "room" : "rooms"}`;

  const address = `${booking.street}${booking.unit ? `, ${booking.unit}` : ""}, ${booking.city}, TX ${booking.zip}`;

  return (
    <article className="rounded-3xl border border-cream-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-semibold tracking-wide text-ink-500">
            {booking.reference}
          </span>
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[booking.status]}`}
          >
            {STATUS_LABELS[booking.status]}
          </span>
        </div>
        <span className="font-display text-3xl leading-none text-ink-900">
          {formatMoney(booking.total_cents)}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="text-base font-semibold text-ink-900">{serviceName}</h3>
        <span className="text-sm text-ink-500">{serviceDetail}</span>
      </div>
      <p className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-ink-900">
        <CalendarIcon className="h-4 w-4 text-brand-600" />
        {formatServiceDate(booking.service_date)} · {slotLabel(booking.slot_start)}
      </p>

      {booking.addons.length > 0 ? (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {booking.addons.map((addon) => (
            <li
              key={addon.id}
              className="rounded-full bg-cream-100 px-2.5 py-1 text-xs font-medium text-ink-700"
            >
              {addon.name} × {addon.qty}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-xs text-ink-500">No add-ons</p>
      )}

      <dl className="mt-4 grid gap-x-6 gap-y-3 border-t border-cream-200 pt-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">
            Customer
          </dt>
          <dd className="mt-1 font-medium text-ink-900">{booking.customer_name}</dd>
          <dd className="mt-1 flex flex-col gap-1 text-sm">
            <a
              href={telHref(booking.phone)}
              className="inline-flex items-center gap-1.5 font-medium text-brand-700 hover:underline"
            >
              <PhoneIcon className="h-3.5 w-3.5" />
              {booking.phone}
            </a>
            <a
              href={`mailto:${booking.email}`}
              className="inline-flex items-center gap-1.5 break-all text-ink-700 hover:underline"
            >
              <MailIcon className="h-3.5 w-3.5 shrink-0" />
              {booking.email}
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">
            Service address
          </dt>
          <dd className="mt-1 leading-relaxed text-ink-900">{address}</dd>
          <dd className="mt-1 text-xs text-ink-500">
            Requested {formatCentralDateTime(booking.created_at)}
          </dd>
        </div>
        {booking.notes ? (
          <div className="sm:col-span-2">
            <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">
              Customer notes
            </dt>
            <dd className="mt-1 whitespace-pre-line leading-relaxed text-ink-700">
              {booking.notes}
            </dd>
          </div>
        ) : null}
      </dl>

      <BookingActions bookingId={booking.id} status={booking.status} />
    </article>
  );
}

type ActionButton = {
  value: "confirmed" | "declined" | "completed" | "cancelled";
  label: string;
  primary?: boolean;
  confirmMessage?: string;
};

function actionButtonsFor(status: BookingStatus): ActionButton[] {
  if (status === "pending") {
    return [
      { value: "confirmed", label: "Confirm booking", primary: true },
      {
        value: "declined",
        label: "Decline",
        confirmMessage:
          "Decline this booking request? The customer will be emailed that you can't make this time.",
      },
    ];
  }
  if (status === "confirmed") {
    return [
      { value: "completed", label: "Mark completed", primary: true },
      {
        value: "cancelled",
        label: "Cancel booking",
        confirmMessage:
          "Cancel this confirmed booking? The customer will be emailed that it was cancelled.",
      },
    ];
  }
  return [];
}

function BookingActions({
  bookingId,
  status,
}: {
  bookingId: string;
  status: BookingStatus;
}) {
  const [state, formAction, pending] = useActionState(
    updateBookingStatusAction,
    INITIAL_STATE,
  );
  const buttons = actionButtonsFor(status);
  if (buttons.length === 0) return null;

  return (
    <form action={formAction} className="mt-5 border-t border-cream-200 pt-4">
      <input type="hidden" name="bookingId" value={bookingId} />
      <div className="flex flex-wrap items-center gap-2">
        {buttons.map((button) => (
          <button
            key={button.value}
            type="submit"
            name="status"
            value={button.value}
            disabled={pending}
            onClick={(event) => {
              if (
                button.confirmMessage &&
                !window.confirm(button.confirmMessage)
              ) {
                event.preventDefault();
              }
            }}
            className={
              button.primary
                ? "inline-flex items-center gap-2 rounded-full bg-brand-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
                : "inline-flex items-center gap-2 rounded-full border border-cream-300 bg-white px-4 py-2 text-xs font-semibold text-ink-900 transition hover:bg-cream-100 disabled:cursor-not-allowed disabled:opacity-60"
            }
          >
            {button.primary && !pending ? <CheckIcon className="h-3.5 w-3.5" /> : null}
            {button.label}
          </button>
        ))}
        {pending ? (
          <span className="inline-flex items-center gap-1.5 text-xs text-ink-500">
            <LoaderIcon className="h-3.5 w-3.5" />
            Updating…
          </span>
        ) : null}
      </div>
      {state.error ? (
        <p role="alert" className="mt-2 text-xs font-medium text-brand-700">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}

function BlockedDates({ blocks, today }: { blocks: BlockRow[]; today: string }) {
  const [state, formAction, pending] = useActionState(addBlockAction, INITIAL_STATE);

  return (
    <section className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm lg:sticky lg:top-24">
      <h2 className="text-lg font-semibold tracking-tight text-ink-900">
        Blocked dates &amp; times
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-ink-500">
        Block a whole day or a single arrival window. Customers won&apos;t be
        able to request blocked times.
      </p>

      <form action={formAction} className="mt-4 space-y-3">
        <div>
          <label htmlFor="block-date" className={labelClass}>
            Date
          </label>
          <input
            id="block-date"
            name="blockDate"
            type="date"
            required
            min={today}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="block-slot" className={labelClass}>
            Time
          </label>
          <select
            id="block-slot"
            name="slotStart"
            defaultValue=""
            className={inputClass}
          >
            <option value="">All day</option>
            {SLOT_HOURS.map((hour) => (
              <option key={hour} value={hour}>
                {slotLabel(hour)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="block-reason" className={labelClass}>
            Note <span className="font-normal text-ink-500">(optional)</span>
          </label>
          <input
            id="block-reason"
            name="reason"
            type="text"
            maxLength={120}
            placeholder="Vacation, equipment repair…"
            className={inputClass}
          />
        </div>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink-900 px-5 py-3 text-sm font-semibold text-cream-50 transition hover:bg-ink-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? (
            <>
              <LoaderIcon className="h-4 w-4" />
              Saving…
            </>
          ) : (
            "Block time"
          )}
        </button>
      </form>

      {state.error ? (
        <p role="alert" className="mt-3 text-sm font-medium text-brand-700">
          {state.error}
        </p>
      ) : null}
      {state.message && !state.error ? (
        <p className="mt-3 text-sm font-medium text-emerald-700">{state.message}</p>
      ) : null}

      <div className="mt-5 border-t border-cream-200 pt-4">
        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-500">
          Upcoming blocks
        </h3>
        {blocks.length === 0 ? (
          <p className="mt-2 text-sm text-ink-500">Nothing blocked yet.</p>
        ) : (
          <ul className="mt-2 divide-y divide-cream-200">
            {blocks.map((block) => (
              <li
                key={block.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
              >
                <span className="text-ink-900">
                  <span className="font-semibold">
                    {formatMediumDate(block.block_date)}
                  </span>
                  <span className="text-ink-500">
                    {" "}
                    · {block.slot_start === null ? "All day" : slotLabel(block.slot_start)}
                    {block.reason ? ` · ${block.reason}` : ""}
                  </span>
                </span>
                <form action={removeBlockAction}>
                  <input type="hidden" name="blockId" value={block.id} />
                  <button
                    type="submit"
                    className="rounded-full border border-cream-300 bg-white px-3 py-1.5 text-xs font-semibold text-ink-700 transition hover:bg-cream-100"
                  >
                    Remove
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
