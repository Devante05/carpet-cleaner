import Link from "next/link";
import { BrandMark } from "./brand-mark";
import { Placeholder } from "./placeholder";

const footerLinks = [
  { href: "/#services", label: "Services" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#area", label: "Service area" },
  { href: "/#reviews", label: "Reviews" },
  { href: "/#contact", label: "Contact" },
  { href: "/book", label: "Book a cleaning" },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-ink-900 text-cream-100">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex flex-col gap-9 sm:flex-row sm:items-start sm:justify-between">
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
              pricing.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-2 gap-x-12 gap-y-2.5 text-sm text-cream-100/80"
          >
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-white"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/owner"
              className="transition-colors hover:text-white"
            >
              Owner
            </Link>
          </nav>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-cream-50/10 pt-6 text-xs text-cream-100/60">
          <Placeholder tone="dark">[LEGAL BUSINESS NAME]</Placeholder>
          <span aria-hidden="true">·</span>
          <Placeholder tone="dark">[PRIVACY POLICY LINK]</Placeholder>
          <span aria-hidden="true">·</span>
          <Placeholder tone="dark">[TERMS LINK]</Placeholder>
          <span aria-hidden="true">·</span>
          <Placeholder tone="dark">[SMS CONSENT TEXT]</Placeholder>
        </div>
      </div>
    </footer>
  );
}
