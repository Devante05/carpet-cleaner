"use client";

import Link from "next/link";
import { useState } from "react";
import { business } from "@/lib/business";
import { CloseIcon, MenuIcon, PhoneIcon } from "./icons";

type MobileNavLink = { href: string; label: string };

export function MobileNav({ links }: { links: MobileNavLink[] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-navigation"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-cream-300 bg-white text-ink-900 transition hover:bg-cream-100"
      >
        {open ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
      </button>

      {open ? (
        <div
          id="mobile-navigation"
          className="absolute inset-x-0 top-full border-b border-cream-200 bg-cream-50/97 shadow-xl shadow-ink-900/5 backdrop-blur-md"
        >
          <nav
            aria-label="Mobile navigation"
            className="mx-auto flex max-w-6xl flex-col px-5 pb-6 pt-2 sm:px-8"
          >
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="border-b border-cream-200/70 py-3.5 text-base font-medium text-ink-700 transition-colors hover:text-brand-600"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <a
                href={business.phone.tel}
                className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700"
              >
                <PhoneIcon className="h-4 w-4" />
                {business.phone.display}
              </a>
              <Link
                href="/owner/login"
                onClick={() => setOpen(false)}
                className="text-sm font-medium text-ink-500 transition-colors hover:text-ink-900"
              >
                Owner login
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </div>
  );
}
