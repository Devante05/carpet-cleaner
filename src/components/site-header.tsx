import Link from "next/link";
import { business } from "@/lib/business";
import { BrandMark } from "./brand-mark";
import { MobileNav } from "./mobile-nav";

const navLinks = [
  { href: "/#services", label: "Services" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#area", label: "Service area" },
  { href: "/#faq", label: "FAQ" },
  { href: "/#contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-cream-200/80 bg-cream-50/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5 sm:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg"
          aria-label="Williams Carpet Cleaning — home"
        >
          <BrandMark />
          <span className="flex flex-col leading-none">
            <span className="text-[1.05rem] font-semibold tracking-tight text-ink-900">
              Williams
            </span>
            <span className="mt-1 text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-brand-600">
              Carpet Cleaning
            </span>
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-6 text-sm font-medium text-ink-700 lg:flex"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-brand-600"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href={business.phone.tel}
            className="hidden text-sm font-medium text-ink-700 transition-colors hover:text-brand-600 md:inline"
          >
            {business.phone.display}
          </a>
          <Link
            href="/book"
            className="inline-flex items-center rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-700"
          >
            Book a cleaning
          </Link>
          <MobileNav links={navLinks} />
        </div>
      </div>
    </header>
  );
}
