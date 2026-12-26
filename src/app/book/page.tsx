import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CalendarIcon } from "@/components/icons";

const steps = [
  "Choose a service",
  "Pick an available time",
  "Add add-ons",
  "Enter your address",
  "Get confirmation",
];

export default function BookPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1fr_0.9fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
              Booking
            </p>
            <h1 className="mt-3 font-display text-5xl tracking-tight text-ink-900 sm:text-6xl">
              Book a cleaning
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-700">
              Online booking is on its way. The booking shell is in place —
              service selection, availability, add-ons, address, and
              confirmation will live right here.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700"
              >
                Back home
              </Link>
              <Link
                href="/#pricing"
                className="inline-flex items-center gap-2 rounded-full border border-cream-300 bg-white px-6 py-3.5 text-sm font-semibold text-ink-900 transition hover:bg-cream-100"
              >
                See pricing
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-cream-200 bg-white p-7 shadow-sm sm:p-8">
            <span
              aria-hidden="true"
              className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"
            >
              <CalendarIcon className="h-6 w-6" />
            </span>
            <h2 className="mt-5 text-lg font-semibold tracking-tight text-ink-900">
              What booking will cover
            </h2>
            <ol className="mt-5 space-y-4">
              {steps.map((step, index) => (
                <li
                  key={step}
                  className="flex items-center gap-3 text-ink-700"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cream-100 text-xs font-semibold text-ink-700">
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
            <p className="mt-6 border-t border-cream-200 pt-5 text-sm text-ink-500">
              In the meantime, pricing and service details are on the home
              page.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
