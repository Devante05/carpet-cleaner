import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { LockIcon } from "@/components/icons";

export default function OwnerPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
          <div className="rounded-[2rem] border border-cream-200 bg-white p-8 shadow-sm sm:p-12">
            <span
              aria-hidden="true"
              className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"
            >
              <LockIcon className="h-6 w-6" />
            </span>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
              Owner access
            </p>
            <h1 className="mt-3 font-display text-5xl tracking-tight text-ink-900">
              Owner login
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-ink-700">
              Owner authentication is in place. The dashboard and job controls
              will appear here soon.
            </p>
            <Link
              href="/"
              className="mt-8 inline-flex items-center gap-2 rounded-full border border-cream-300 bg-cream-50 px-6 py-3.5 text-sm font-semibold text-ink-900 transition hover:bg-cream-100"
            >
              Back home
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
