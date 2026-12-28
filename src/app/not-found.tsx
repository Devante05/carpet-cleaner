import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ArrowRightIcon, PhoneIcon } from "@/components/icons";
import { business } from "@/lib/business";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto max-w-2xl px-5 py-20 text-center sm:px-8 sm:py-28">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
            404 — Page not found
          </p>
          <h1 className="mt-4 font-display text-5xl tracking-tight text-ink-900 sm:text-6xl">
            This page took a wrong turn.
          </h1>
          <p className="mx-auto mt-5 max-w-md text-lg leading-relaxed text-ink-500">
            The page you&apos;re looking for doesn&apos;t exist or has moved.
            Head back home, or request a cleaning online.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700"
            >
              Back home
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <Link
              href="/book"
              className="inline-flex items-center gap-2 rounded-full border border-cream-300 bg-white px-6 py-3.5 text-sm font-semibold text-ink-900 transition hover:bg-cream-100"
            >
              Book a cleaning
            </Link>
          </div>
          <p className="mt-8 text-sm text-ink-500">
            Or call us at{" "}
            <a
              href={business.phone.tel}
              className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:underline"
            >
              <PhoneIcon className="h-4 w-4" />
              {business.phone.display}
            </a>
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
