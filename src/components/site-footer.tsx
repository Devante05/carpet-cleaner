import Link from "next/link";
import { business } from "@/lib/business";
import { BrandMark } from "./brand-mark";
import { ClockIcon, MailIcon, PhoneIcon } from "./icons";

const exploreLinks = [
  { href: "/#services", label: "Services" },
  { href: "/#pricing", label: "Pricing & add-ons" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#area", label: "Service area" },
  { href: "/#faq", label: "FAQ" },
  { href: "/#contact", label: "Contact" },
  { href: "/book", label: "Book a cleaning" },
];

const year = new Date().getFullYear();

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-ink-900 text-cream-100">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-14">
        <div className="grid gap-10 md:grid-cols-[1.2fr_0.8fr_1.1fr]">
          <div className="max-w-xs">
            <div className="flex items-center gap-2.5">
              <BrandMark className="h-9 w-9" />
              <span className="flex flex-col leading-none">
                <span className="text-[1.05rem] font-semibold tracking-tight text-cream-50">
                  Williams
                </span>
                <span className="mt-1 text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-brand-100">
                  Carpet Cleaning
                </span>
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-cream-100/70">
              Professional carpet cleaning for Austin, TX — with clear, upfront
              pricing and easy online booking.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-cream-100/60">
              Serving a {business.serviceArea.radiusMiles}-mile radius around{" "}
              {business.serviceArea.baseZip}.
            </p>
          </div>

          <nav aria-label="Footer navigation">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cream-100/50">
              Explore
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-cream-100/80">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition-colors hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cream-100/50">
              Contact
            </p>
            <ul className="mt-4 space-y-3 text-sm text-cream-100/80">
              <li>
                <a
                  href={business.phone.tel}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <PhoneIcon className="h-4 w-4 text-brand-100" />
                  {business.phone.display}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${business.email}`}
                  className="inline-flex items-center gap-2.5 break-all transition-colors hover:text-white"
                >
                  <MailIcon className="h-4 w-4 shrink-0 text-brand-100" />
                  {business.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-100" />
                <span>
                  {business.hours.summary}
                  <span className="block text-xs text-cream-100/50">
                    {business.hours.timezoneLabel}
                  </span>
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-cream-50/10 pt-6 text-xs text-cream-100/60 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <p>
            © {year} {business.legalName} · {business.serviceArea.city},{" "}
            {business.serviceArea.state}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link href="/privacy" className="transition-colors hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-white">
              Terms of Service
            </Link>
            <Link href="/owner/login" className="transition-colors hover:text-white">
              Owner login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
