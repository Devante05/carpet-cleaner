import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Placeholder } from "@/components/placeholder";
import {
  ArrowRightIcon,
  CheckIcon,
  HouseIcon,
  LayersIcon,
  PinIcon,
  SparkleIcon,
} from "@/components/icons";

const services = [
  {
    name: "Standard Room Cleaning",
    tag: "Everyday clean",
    price: "$55",
    unit: "per room",
    note: "3-room minimum · $165 total",
    description:
      "An everyday clean for carpeted rooms up to 200 sq ft. Three-room minimum applies to room-based packages.",
    icon: SparkleIcon,
    featured: false,
  },
  {
    name: "Deep-Soil Cleaning",
    tag: "High-traffic areas",
    price: "$75",
    unit: "per room",
    note: "3-room minimum · $225 total",
    description:
      "A deeper clean built for heavily soiled, high-traffic carpet. Three-room minimum applies to room-based packages.",
    icon: LayersIcon,
    featured: false,
  },
  {
    name: "Whole-Home Package",
    tag: "Up to 6 rooms",
    price: "$325",
    unit: "flat rate",
    note: "One package, one flat price",
    description:
      "Refresh up to six rooms across your home for one flat rate — our simplest way to clean the whole house.",
    icon: HouseIcon,
    featured: true,
  },
];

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
    body: "Serving Austin, TX — exact ZIP codes and service radius are being finalized.",
  },
];

const addons = [
  { name: "Pet urine / odor treatment", price: "$35", unit: "per room" },
  { name: "Spot / stain treatment", price: "$25", unit: "per area" },
  { name: "Stair cleaning", price: "$45", unit: "per flight" },
  { name: "Hallway", price: "$30", unit: "" },
  { name: "Walk-in closet", price: "$20", unit: "" },
];

const contactItems = [
  { label: "Email", value: "[CONTACT EMAIL]" },
  { label: "Phone", value: "[PHONE]" },
  { label: "Hours", value: "[HOURS]" },
  { label: "Time zone", value: "[TIMEZONE]" },
];

export default function Home() {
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
                Serving Austin, TX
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
              const Icon = service.icon;
              return (
                <li
                  key={service.name}
                  className={
                    service.featured
                      ? "relative flex flex-col rounded-3xl bg-ink-900 p-7 text-cream-50 shadow-xl shadow-ink-900/20 sm:p-8"
                      : "relative flex flex-col rounded-3xl border border-cream-200 bg-white p-7 text-ink-900 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-ink-900/5 sm:p-8"
                  }
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      aria-hidden="true"
                      className={
                        service.featured
                          ? "inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-cream-50/10 text-cream-50"
                          : "inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"
                      }
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span
                      className={
                        service.featured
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
                      service.featured
                        ? "mt-2 text-sm leading-relaxed text-cream-100/70"
                        : "mt-2 text-sm leading-relaxed text-ink-500"
                    }
                  >
                    {service.description}
                  </p>

                  <div
                    className={
                      service.featured
                        ? "mt-8 flex items-baseline gap-2 border-t border-cream-50/10 pt-6"
                        : "mt-8 flex items-baseline gap-2 border-t border-cream-200 pt-6"
                    }
                  >
                    <span className="font-display text-5xl leading-none">
                      {service.price}
                    </span>
                    <span
                      className={
                        service.featured
                          ? "text-sm text-cream-100/70"
                          : "text-sm text-ink-500"
                      }
                    >
                      {service.unit}
                    </span>
                  </div>
                  <p
                    className={
                      service.featured
                        ? "mt-2 text-xs text-cream-100/60"
                        : "mt-2 text-xs text-ink-500"
                    }
                  >
                    {service.note}
                  </p>

                  <Link
                    href="/book"
                    className={
                      service.featured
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
                <p className="mt-2 text-sm text-ink-700">
                  Payment details are being finalized:{" "}
                  <Placeholder>[PAYMENT_TERMS]</Placeholder>
                </p>
              </div>
            </div>

            <div className="rounded-3xl border border-cream-200 bg-white p-3 shadow-sm sm:p-4">
              <p className="px-4 pb-1 pt-3 text-xs font-semibold uppercase tracking-[0.16em] text-ink-500">
                Add-ons
              </p>
              <ul className="divide-y divide-cream-200">
                {addons.map((addon) => (
                  <li
                    key={addon.name}
                    className="flex items-center justify-between gap-4 px-4 py-4"
                  >
                    <span className="text-[0.95rem] font-medium text-ink-900">
                      {addon.name}
                    </span>
                    <span className="shrink-0 text-sm text-ink-500">
                      <span className="font-display text-2xl text-ink-900">
                        {addon.price}
                      </span>
                      {addon.unit ? ` ${addon.unit}` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Service area + Reviews */}
        <section
          aria-label="Service area and reviews"
          className="mx-auto grid max-w-6xl gap-6 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-2"
        >
          <article
            id="area"
            aria-labelledby="area-heading"
            className="rounded-3xl border border-cream-200 bg-white p-8 shadow-sm sm:p-10"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"
            >
              <PinIcon className="h-6 w-6" />
            </span>
            <h2
              id="area-heading"
              className="mt-6 font-display text-4xl tracking-tight text-ink-900"
            >
              Service area
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-ink-700">
              Serving Austin, TX.
            </p>
            <p className="mt-2 leading-relaxed text-ink-500">
              ZIP codes: <Placeholder>[ZIP_LIST]</Placeholder> · Radius:{" "}
              <Placeholder>[RADIUS_MI]</Placeholder> miles from{" "}
              <Placeholder>[HOME_BASE_CITY]</Placeholder>.
            </p>
          </article>

          <article
            id="reviews"
            aria-labelledby="reviews-heading"
            className="rounded-3xl bg-ink-900 p-8 text-cream-50 shadow-xl shadow-ink-900/15 sm:p-10"
          >
            <span
              aria-hidden="true"
              className="block font-display text-7xl leading-[0.6] text-brand-500"
            >
              &ldquo;
            </span>
            <h2
              id="reviews-heading"
              className="mt-5 font-display text-4xl tracking-tight"
            >
              Reviews
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-cream-100/85">
              <Placeholder tone="dark">
                [REVIEWS_PLACEHOLDER — provide approved review text before
                launch.]
              </Placeholder>
            </p>
          </article>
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
                out — we proudly serve Austin, TX.
              </p>
              <Link
                href="/book"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700"
              >
                Book a cleaning
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>

            <dl className="grid gap-4 sm:grid-cols-2">
              {contactItems.map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-cream-200 bg-white p-5"
                >
                  <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-500">
                    {item.label}
                  </dt>
                  <dd className="mt-2.5">
                    <Placeholder>{item.value}</Placeholder>
                  </dd>
                </div>
              ))}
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
                  Head to the booking page to get started with Williams Carpet
                  Cleaning in Austin.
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
      </main>

      <SiteFooter />
    </div>
  );
}
