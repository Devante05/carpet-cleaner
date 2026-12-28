import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ServiceAreaMap } from "@/components/service-area-map";
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  HouseIcon,
  LayersIcon,
  MailIcon,
  PhoneIcon,
  PinIcon,
  PlusIcon,
  SparkleIcon,
} from "@/components/icons";
import {
  addons,
  business,
  services,
  type ServiceId,
} from "@/lib/business";

const SERVICE_ICONS: Record<ServiceId, typeof SparkleIcon> = {
  standard: SparkleIcon,
  deep: LayersIcon,
  whole_home: HouseIcon,
};

const highlights = [
  {
    title: "Upfront per-room pricing",
    body: "Flat per-room rates and a 3-room minimum on room-based packages, listed right on this page.",
  },
  {
    title: "Add-ons priced individually",
    body: "Pet odor, stains, stairs, hallways, and closets each have a clear published price.",
  },
  {
    title: "Local to Austin, TX",
    body: `Serving homes within ${business.serviceArea.radiusMiles} miles of ${business.serviceArea.baseZip} — ${business.serviceArea.zips.length} Austin-area ZIP codes.`,
  },
];

const howItWorks = [
  {
    number: "01",
    title: "Request a time",
    body: "Choose your service, add-ons, and a 2-hour arrival window online. It takes about a minute, and no payment is needed to request.",
    icon: CalendarIcon,
  },
  {
    number: "02",
    title: "We confirm",
    body: "We’ll call or email to confirm your appointment and review the estimate before we arrive. Your time is locked in once we confirm.",
    icon: PhoneIcon,
  },
  {
    number: "03",
    title: "We clean",
    body: "We arrive in your window and get to work. Payment is collected after service.",
    icon: SparkleIcon,
  },
];

const faqs = [
  {
    question: "How much does carpet cleaning cost?",
    answer:
      "Standard room cleaning is $55 per room and deep-soil cleaning is $75 per room, with a 3-room minimum on room-based packages ($165 and $225). The whole-home package is $325 flat for up to 6 rooms. Add-ons are priced individually and listed in the pricing section.",
  },
  {
    question: "What counts as a room?",
    answer:
      "A standard room is up to 200 sq ft of carpeted floor. Larger rooms are quoted before service — call or email us if you’re not sure how to count your space.",
  },
  {
    question: "What’s the difference between standard and deep-soil cleaning?",
    answer:
      "Standard room cleaning is an everyday clean for carpeted rooms. Deep-soil cleaning is a deeper clean built for heavily soiled, high-traffic carpet.",
  },
  {
    question: "Do you serve my ZIP code?",
    answer: `We serve a ${business.serviceArea.radiusMiles}-mile radius around ${business.serviceArea.baseZip} in ${business.serviceArea.city}, which covers ${business.serviceArea.zips.length} ZIP codes. Check the service area section above, or call ${business.phone.display} if you’re not sure.`,
  },
  {
    question: "How do I pay?",
    answer: business.paymentTerms,
  },
  {
    question: "How do I book, change, or cancel an appointment?",
    answer: `Request a cleaning online any time from the booking page. We’ll contact you by phone or email to confirm your appointment. To change or cancel, call ${business.phone.display} or email ${business.email} as soon as you can.`,
  },
  {
    question: "Do you send text messages?",
    answer:
      "No. We don’t send SMS messages — we confirm appointments and share updates by phone call or email.",
  },
];

const contactItems = [
  {
    label: "Phone",
    value: business.phone.display,
    hint: "Call us — we don’t text.",
    href: business.phone.tel,
    icon: PhoneIcon,
  },
  {
    label: "Email",
    value: business.email,
    hint: "Questions, quotes, or booking changes.",
    href: `mailto:${business.email}`,
    icon: MailIcon,
  },
  {
    label: "Hours",
    value: business.hours.summary,
    hint: business.hours.timezoneLabel,
    href: null,
    icon: ClockIcon,
  },
  {
    label: "Service area",
    value: `${business.serviceArea.city}, ${business.serviceArea.state}`,
    hint: `${business.serviceArea.radiusMiles}-mile radius around ${business.serviceArea.baseZip}`,
    href: "#area",
    icon: PinIcon,
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: business.legalName,
  telephone: business.phone.tel,
  email: business.email,
  priceRange: "$$",
  address: {
    "@type": "PostalAddress",
    addressLocality: business.serviceArea.city,
    addressRegion: business.serviceArea.state,
    postalCode: business.serviceArea.baseZip,
    addressCountry: "US",
  },
  areaServed: business.serviceArea.zips.map((zip) => ({
    "@type": "PostalAddress",
    addressLocality: business.serviceArea.city,
    addressRegion: business.serviceArea.state,
    postalCode: zip,
    addressCountry: "US",
  })),
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "07:00",
      closes: "24:00",
    },
  ],
};

export default function Home() {
  const { radiusMiles, baseZip, city, state, zips } = business.serviceArea;

  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-32 -top-24 h-96 w-96 rounded-full bg-brand-100/60 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 top-72 h-72 w-72 rounded-full bg-cream-200/80 blur-3xl"
          />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-24 pt-12 sm:px-8 sm:pt-16 lg:grid-cols-[1.02fr_1fr] lg:gap-16 lg:pb-28 lg:pt-20">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-cream-300 bg-white/70 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-brand-500"
                />
                Serving {city}, {state}
              </p>
              <h1 className="mt-5 font-display text-5xl leading-[1.02] tracking-tight text-ink-900 sm:text-6xl lg:text-[4.4rem]">
                Cleaner carpets,{" "}
                <span className="italic text-brand-600">
                  clear upfront pricing.
                </span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-500">
                Williams Carpet Cleaning brings professional carpet cleaning to
                Austin homes — straightforward per-room pricing, simple add-ons,
                and a flat-rate whole-home package.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/book"
                  className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700"
                >
                  Book a cleaning
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <a
                  href="#pricing"
                  className="inline-flex items-center gap-2 rounded-full border border-cream-300 bg-white px-6 py-3.5 text-sm font-semibold text-ink-900 transition hover:border-ink-900/20 hover:bg-cream-100"
                >
                  See pricing
                </a>
              </div>
              <p className="mt-5 text-sm text-ink-500">
                Prefer to talk? Call{" "}
                <a
                  href={business.phone.tel}
                  className="font-semibold text-brand-700 underline-offset-4 hover:underline"
                >
                  {business.phone.display}
                </a>{" "}
                — {business.hours.short}.
              </p>

              <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-cream-200 pt-6">
                <div>
                  <dt className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-ink-500">
                    Standard room
                  </dt>
                  <dd className="mt-1.5 font-display text-4xl text-ink-900">
                    $55
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-ink-500">
                    Deep-soil room
                  </dt>
                  <dd className="mt-1.5 font-display text-4xl text-ink-900">
                    $75
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-ink-500">
                    Whole home
                  </dt>
                  <dd className="mt-1.5 font-display text-4xl text-ink-900">
                    $325
                  </dd>
                </div>
              </dl>
            </div>

            <div className="relative mb-8 lg:mb-0">
              <div className="relative aspect-[3/2] overflow-hidden rounded-[2rem] bg-cream-200 shadow-2xl shadow-ink-900/20 ring-1 ring-ink-900/5">
                <Image
                  src="/hero-shampooer.png"
                  alt="A red upright carpet shampooer leaving a freshly cleaned stripe across light beige carpet in a sunlit living room"
                  fill
                  sizes="(min-width: 1024px) 560px, (min-width: 640px) 88vw, 100vw"
                  className="object-cover"
                  loading="eager"
                  fetchPriority="high"
                />
              </div>
              <div className="absolute -bottom-6 left-4 right-4 flex items-center gap-3 rounded-2xl bg-white/95 p-4 shadow-xl shadow-ink-900/10 ring-1 ring-ink-900/5 backdrop-blur sm:left-auto sm:right-6 sm:w-[19.5rem]">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"
                >
                  <CheckIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink-900">
                    Room packages from $55
                  </p>
                  <p className="mt-0.5 text-xs text-ink-500">
                    3-room minimum on room-based packages
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Highlights */}
        <section
          aria-label="Why choose Williams Carpet Cleaning"
          className="border-y border-cream-200 bg-white/60"
        >
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-8 md:grid-cols-3">
            {highlights.map((item) => (
              <div key={item.title} className="flex gap-4">
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600"
                >
                  <CheckIcon className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-base font-semibold tracking-tight text-ink-900">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-500">
                    {item.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Services */}
        <section
          id="services"
          aria-labelledby="services-heading"
          className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
              Services
            </p>
            <h2
              id="services-heading"
              className="mt-3 font-display text-4xl tracking-tight text-ink-900 sm:text-5xl"
            >
              Choose the clean that fits your home.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-ink-500">
              Three straightforward options — priced per room or as one
              flat-rate package for the whole house.
            </p>
          </div>

          <ul className="mt-12 grid gap-6 lg:grid-cols-3">
            {services.map((service) => {
              const Icon = SERVICE_ICONS[service.id];
              const featured = service.id === "whole_home";
              return (
                <li
                  key={service.id}
                  className={
                    featured
                      ? "relative flex flex-col rounded-3xl bg-ink-900 p-7 text-cream-50 shadow-xl shadow-ink-900/20 sm:p-8"
                      : "relative flex flex-col rounded-3xl border border-cream-200 bg-white p-7 text-ink-900 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-ink-900/5 sm:p-8"
                  }
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      aria-hidden="true"
                      className={
                        featured
                          ? "inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-cream-50/10 text-cream-50"
                          : "inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"
                      }
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span
                      className={
                        featured
                          ? "rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold text-white"
                          : "rounded-full bg-cream-100 px-3 py-1 text-xs font-semibold text-ink-700"
                      }
                    >
                      {service.tag}
                    </span>
                  </div>

                  <h3 className="mt-6 text-xl font-semibold tracking-tight">
                    {service.name}
                  </h3>
                  <p
                    className={
                      featured
                        ? "mt-2 text-sm leading-relaxed text-cream-100/70"
                        : "mt-2 text-sm leading-relaxed text-ink-500"
                    }
                  >
                    {service.description}
                  </p>

                  <div
                    className={
                      featured
                        ? "mt-8 flex items-baseline gap-2 border-t border-cream-50/10 pt-6"
                        : "mt-8 flex items-baseline gap-2 border-t border-cream-200 pt-6"
                    }
                  >
                    <span className="font-display text-5xl leading-none">
                      {service.priceLabel}
                    </span>
                    <span
                      className={
                        featured
                          ? "text-sm text-cream-100/70"
                          : "text-sm text-ink-500"
                      }
                    >
                      {service.unit}
                    </span>
                  </div>
                  <p
                    className={
                      featured
                        ? "mt-2 text-xs text-cream-100/60"
                        : "mt-2 text-xs text-ink-500"
                    }
                  >
                    {service.note}
                  </p>

                  <Link
                    href={`/book?service=${service.id}`}
                    className={
                      featured
                        ? "mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-cream-50 px-5 py-3 text-sm font-semibold text-ink-900 transition hover:bg-white"
                        : "mt-7 inline-flex items-center justify-center gap-2 rounded-full border border-ink-900/10 bg-cream-50 px-5 py-3 text-sm font-semibold text-ink-900 transition hover:border-brand-600 hover:bg-brand-50 hover:text-brand-700"
                    }
                  >
                    Book this service
                    <ArrowRightIcon className="h-4 w-4" />
                  </Link>
                </li>
              );
            })}
          </ul>

          <p className="mt-6 text-sm text-ink-500">
            A standard room is up to 200 sq ft. Larger rooms are quoted before
            service.
          </p>
        </section>

        {/* Pricing and add-ons */}
        <section
          id="pricing"
          aria-labelledby="pricing-heading"
          className="border-y border-cream-200 bg-cream-100/70"
        >
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[1fr_1.05fr] lg:items-start lg:gap-16">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
                Pricing
              </p>
              <h2
                id="pricing-heading"
                className="mt-3 font-display text-4xl tracking-tight text-ink-900 sm:text-5xl"
              >
                Pricing and add-ons
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-ink-700">
                Pricing is per room, with a 3-room minimum on room-based
                packages. A standard room is up to 200 sq ft; larger rooms are
                quoted before service.
              </p>
              <div className="mt-8 rounded-2xl border border-cream-200 bg-white p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-500">
                  Payment terms
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink-700">
                  {business.paymentTerms}
                </p>
              </div>
              <Link
                href="/book"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 underline-offset-4 hover:underline"
              >
                Build your estimate and request a time
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>

            <div className="rounded-3xl border border-cream-200 bg-white p-3 shadow-sm sm:p-4">
              <p className="px-4 pb-1 pt-3 text-xs font-semibold uppercase tracking-[0.16em] text-ink-500">
                Add-ons
              </p>
              <ul className="divide-y divide-cream-200">
                {addons.map((addon) => (
                  <li
                    key={addon.id}
                    className="flex items-center justify-between gap-4 px-4 py-4"
                  >
                    <span className="text-[0.95rem] font-medium text-ink-900">
                      {addon.name}
                    </span>
                    <span className="shrink-0 text-sm text-ink-500">
                      <span className="font-display text-2xl text-ink-900">
                        {addon.priceLabel}
                      </span>
                      {addon.unit ? ` ${addon.unit}` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          aria-labelledby="how-heading"
          className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
              How it works
            </p>
            <h2
              id="how-heading"
              className="mt-3 font-display text-4xl tracking-tight text-ink-900 sm:text-5xl"
            >
              From request to clean carpets in three steps.
            </h2>
          </div>

          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {howItWorks.map((step) => {
              const Icon = step.icon;
              return (
                <li
                  key={step.number}
                  className="relative overflow-hidden rounded-3xl border border-cream-200 bg-white p-7 shadow-sm"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-1 -top-4 font-display text-8xl leading-none text-cream-100"
                  >
                    {step.number}
                  </span>
                  <span
                    aria-hidden="true"
                    className="relative inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="relative mt-5 text-lg font-semibold tracking-tight text-ink-900">
                    {step.title}
                  </h3>
                  <p className="relative mt-2 text-sm leading-relaxed text-ink-500">
                    {step.body}
                  </p>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Service area */}
        <section
          id="area"
          aria-labelledby="area-heading"
          className="border-y border-cream-200 bg-cream-100/70"
        >
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14">
            <div>
              <span
                aria-hidden="true"
                className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"
              >
                <PinIcon className="h-6 w-6" />
              </span>
              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
                Service area
              </p>
              <h2
                id="area-heading"
                className="mt-3 font-display text-4xl tracking-tight text-ink-900 sm:text-5xl"
              >
                Serving {city} within {radiusMiles} miles of {baseZip}.
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-ink-700">
                We bring professional carpet cleaning to homes across{" "}
                {city}, {state} and nearby communities. If your address is
                inside the circle, you&apos;re in our service area.
              </p>

              <dl className="mt-8 grid grid-cols-3 gap-4 border-y border-cream-200 py-5">
                <div>
                  <dt className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-ink-500">
                    Radius
                  </dt>
                  <dd className="mt-1 font-display text-3xl text-ink-900">
                    {radiusMiles} mi
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-ink-500">
                    ZIP codes
                  </dt>
                  <dd className="mt-1 font-display text-3xl text-ink-900">
                    {zips.length}
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-ink-500">
                    Availability
                  </dt>
                  <dd className="mt-1 font-display text-3xl text-ink-900">
                    7 days
                  </dd>
                </div>
              </dl>

              <details className="group mt-6 rounded-2xl border border-cream-200 bg-white p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-ink-900 [&::-webkit-details-marker]:hidden">
                  See covered ZIP codes
                  <PlusIcon className="h-4 w-4 shrink-0 text-brand-600 transition-transform group-open:rotate-45" />
                </summary>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {zips.map((zip) => (
                    <li
                      key={zip}
                      className="rounded-md bg-cream-100 px-2 py-1 font-mono text-xs text-ink-700"
                    >
                      {zip}
                    </li>
                  ))}
                </ul>
              </details>

              <p className="mt-5 text-sm leading-relaxed text-ink-500">
                Not sure if you&apos;re in range? Call{" "}
                <a
                  href={business.phone.tel}
                  className="font-semibold text-brand-700 hover:underline"
                >
                  {business.phone.display}
                </a>{" "}
                or email{" "}
                <a
                  href={`mailto:${business.email}`}
                  className="font-semibold text-brand-700 hover:underline"
                >
                  {business.email}
                </a>
                .
              </p>
            </div>

            <div>
              <div className="rounded-[2rem] border border-cream-200 bg-white p-2 shadow-sm">
                <ServiceAreaMap />
              </div>
              <p className="mt-3 px-2 text-xs leading-relaxed text-ink-500">
                Map shows the {radiusMiles}-mile service radius around{" "}
                {baseZip}. Drag or use the + / − buttons to explore — map data ©
                OpenStreetMap contributors.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section
          id="faq"
          aria-labelledby="faq-heading"
          className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24"
        >
          <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-14">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
                FAQ
              </p>
              <h2
                id="faq-heading"
                className="mt-3 font-display text-4xl tracking-tight text-ink-900 sm:text-5xl"
              >
                Questions, answered.
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-ink-500">
                Still wondering about something? Call or email us — we&apos;re
                happy to help.
              </p>
              <a
                href={business.phone.tel}
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:underline"
              >
                <PhoneIcon className="h-4 w-4" />
                {business.phone.display}
              </a>
            </div>

            <div className="divide-y divide-cream-200 rounded-3xl border border-cream-200 bg-white px-6 shadow-sm sm:px-8">
              {faqs.map((faq) => (
                <details key={faq.question} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-base font-semibold text-ink-900 [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <span
                      aria-hidden="true"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cream-100 text-brand-600 transition-transform group-open:rotate-45"
                    >
                      <PlusIcon className="h-4 w-4" />
                    </span>
                  </summary>
                  <p className="mt-3 max-w-2xl pr-8 text-sm leading-relaxed text-ink-700">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Contact */}
        <section
          id="contact"
          aria-labelledby="contact-heading"
          className="border-t border-cream-200 bg-cream-100/70"
        >
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
                Contact
              </p>
              <h2
                id="contact-heading"
                className="mt-3 font-display text-4xl tracking-tight text-ink-900 sm:text-5xl"
              >
                Talk to Williams Carpet Cleaning
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-ink-700">
                Questions about pricing, add-ons, or your service area? Reach
                out — or request a cleaning online and we&apos;ll confirm your
                appointment.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/book"
                  className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700"
                >
                  Book a cleaning
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <a
                  href={business.phone.tel}
                  className="inline-flex items-center gap-2 rounded-full border border-cream-300 bg-white px-6 py-3.5 text-sm font-semibold text-ink-900 transition hover:bg-cream-100"
                >
                  <PhoneIcon className="h-4 w-4" />
                  Call {business.phone.display}
                </a>
              </div>
            </div>

            <dl className="grid gap-4 sm:grid-cols-2">
              {contactItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-cream-200 bg-white p-5"
                  >
                    <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-ink-500">
                      <Icon className="h-4 w-4 text-brand-600" />
                      {item.label}
                    </dt>
                    <dd className="mt-2.5 text-[0.95rem] font-semibold text-ink-900">
                      {item.href ? (
                        <a
                          href={item.href}
                          className="break-words underline-offset-4 hover:text-brand-700 hover:underline"
                        >
                          {item.value}
                        </a>
                      ) : (
                        item.value
                      )}
                    </dd>
                    <dd className="mt-1 text-xs leading-relaxed text-ink-500">
                      {item.hint}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </section>

        {/* CTA */}
        <section
          aria-labelledby="cta-heading"
          className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24"
        >
          <div className="relative overflow-hidden rounded-[2rem] bg-brand-600 px-7 py-12 text-white shadow-xl shadow-brand-600/25 sm:px-12 sm:py-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-ink-900/25 blur-3xl"
            />
            <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <h2
                  id="cta-heading"
                  className="font-display text-4xl tracking-tight sm:text-5xl"
                >
                  Ready for cleaner carpets?
                </h2>
                <p className="mt-3 text-base leading-relaxed text-white/85 sm:text-lg">
                  Request a time online in about a minute, or call{" "}
                  <a
                    href={business.phone.tel}
                    className="font-semibold text-white underline-offset-4 hover:underline"
                  >
                    {business.phone.display}
                  </a>{" "}
                  — {business.hours.short}.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/book"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-brand-700 shadow-sm transition hover:bg-cream-50"
                >
                  Book a cleaning
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <a
                  href="#pricing"
                  className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Review pricing
                </a>
              </div>
            </div>
          </div>
        </section>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </main>

      <SiteFooter />
    </div>
  );
}
