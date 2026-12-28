import type { ReactNode } from "react";
import { business } from "@/lib/business";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export function LegalPage({
  title,
  effectiveDate,
  children,
}: {
  title: string;
  effectiveDate: string;
  children: ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
            Legal
          </p>
          <h1 className="mt-3 font-display text-5xl tracking-tight text-ink-900 sm:text-6xl">
            {title}
          </h1>
          <p className="mt-4 text-sm text-ink-500">Effective {effectiveDate}</p>

          <div className="mt-10 space-y-9 rounded-3xl border border-cream-200 bg-white p-7 text-[0.95rem] leading-relaxed text-ink-700 shadow-sm sm:p-10">
            {children}
          </div>

          <p className="mt-6 text-sm leading-relaxed text-ink-500">
            Questions about this page? Email{" "}
            <a
              href={`mailto:${business.email}`}
              className="font-semibold text-brand-700 hover:underline"
            >
              {business.email}
            </a>{" "}
            or call{" "}
            <a
              href={business.phone.tel}
              className="font-semibold text-brand-700 hover:underline"
            >
              {business.phone.display}
            </a>
            .
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h2 className="font-display text-2xl tracking-tight text-ink-900 sm:text-3xl">
        {title}
      </h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

export function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-brand-500">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}
