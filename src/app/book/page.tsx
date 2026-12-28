import { Suspense } from "react";
import { connection } from "next/server";
import { BookingClient } from "@/components/booking/booking-client";
import { ClockIcon, MailIcon, PhoneIcon } from "@/components/icons";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { business, type ServiceId } from "@/lib/business";
import { isBookingBackendConfigured } from "@/lib/supabase/server";

export const metadata = {
  title: "Book a cleaning",
  description:
    "Request carpet cleaning in Austin, TX. Pick a service, add-ons, and an arrival window — we'll confirm your appointment by phone or email.",
};

type BookPageProps = {
  searchParams: Promise<{ service?: string | string[] }>;
};

function parseService(value: string | string[] | undefined): ServiceId | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw === "standard" || raw === "deep" || raw === "whole_home"
    ? raw
    : undefined;
}

export default function BookPage({ searchParams }: BookPageProps) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-cream-200 bg-cream-100/60">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-100/60 blur-3xl"
          />
          <div className="relative mx-auto max-w-6xl px-5 pb-12 pt-12 sm:px-8 sm:pb-14 sm:pt-16">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
              Booking
            </p>
            <h1 className="mt-3 font-display text-5xl tracking-tight text-ink-900 sm:text-6xl">
              Book a cleaning
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-700">
              Pick your service, add-ons, and an arrival window. It takes about a
              minute — we&apos;ll confirm your appointment by phone or email
              before it&apos;s locked in.
            </p>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-700">
              <a
                href={business.phone.tel}
                className="inline-flex items-center gap-2 font-semibold text-brand-700 hover:underline"
              >
                <PhoneIcon className="h-4 w-4" />
                {business.phone.display}
              </a>
              <span className="inline-flex items-center gap-2">
                <ClockIcon className="h-4 w-4 text-ink-500" />
                {business.hours.summary}
              </span>
              <a
                href={`mailto:${business.email}`}
                className="inline-flex items-center gap-2 font-semibold text-brand-700 hover:underline"
              >
                <MailIcon className="h-4 w-4" />
                {business.email}
              </a>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
          <Suspense fallback={<BookingSkeleton />}>
            <BookingGate searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

async function BookingGate({
  searchParams,
}: {
  searchParams: BookPageProps["searchParams"];
}) {
  await connection();
  const params = await searchParams;
  return (
    <BookingClient
      enabled={isBookingBackendConfigured()}
      initialService={parseService(params.service)}
    />
  );
}

function BookingSkeleton() {
  return (
    <div
      className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]"
      aria-hidden="true"
    >
      <div className="space-y-6">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="h-44 animate-pulse rounded-3xl border border-cream-200 bg-white"
          />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-3xl border border-cream-200 bg-white" />
    </div>
  );
}
