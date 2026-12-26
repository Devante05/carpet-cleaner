import Link from "next/link";

const services = [
  { name: "Standard Room Cleaning", price: "$55 per room · 3-room minimum $165" },
  { name: "Deep-Soil Cleaning", price: "$75 per room · 3-room minimum $225" },
  { name: "Whole-Home Package", price: "$325 · up to 6 rooms" },
];

const addons = [
  "Pet urine/odor treatment — $35 per room",
  "Spot/stain treatment — $25 per area",
  "Stair cleaning — $45 per flight",
  "Hallway — $30",
  "Walk-in closet — $20",
];

export default function Home() {
  return (
    <div className="min-h-full bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4"
        >
          <span className="font-semibold tracking-tight">
            Williams Carpet Cleaning
          </span>
          <div className="flex items-center gap-4 text-sm">
            <Link className="underline underline-offset-4" href="/book">
              Book
            </Link>
            <Link className="underline underline-offset-4" href="/owner">
              Owner
            </Link>
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-5 pb-20">
        <section aria-labelledby="hero-heading" className="py-16">
          <p className="text-sm font-semibold uppercase tracking-widest text-slate-500">
            Serving Austin, TX
          </p>
          <h1
            id="hero-heading"
            className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl"
          >
            Carpet cleaning in Austin, TX
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-600">
            Professional carpet cleaning with clear, upfront pricing. Hours,
            contact details, service ZIP codes, and legal text are still being
            finalized.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              className="rounded-md bg-slate-900 px-5 py-3 font-medium text-white"
              href="/book"
            >
              Book a cleaning
            </Link>
            <a
              className="rounded-md border border-slate-300 px-5 py-3 font-medium"
              href="#contact"
            >
              Contact details
            </a>
          </div>
        </section>

        <section aria-labelledby="services-heading" className="py-10">
          <h2 id="services-heading" className="text-2xl font-semibold">
            Services
          </h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-3">
            {services.map((service) => (
              <li key={service.name} className="rounded-lg border border-slate-200 bg-white p-5">
                <h3 className="font-semibold">{service.name}</h3>
                <p className="mt-2 text-slate-600">{service.price}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="pricing-heading" className="py-10">
          <h2 id="pricing-heading" className="text-2xl font-semibold">
            Pricing and add-ons
          </h2>
          <p className="mt-3 text-slate-600">
            Pricing model: per room, with a 3-room minimum on room-based
            packages. A standard room is up to 200 sq ft; larger rooms are
            quoted before service. Payment terms: [PAYMENT_TERMS].
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {addons.map((addon) => (
              <li key={addon} className="rounded-full bg-white px-3 py-1 text-sm ring-1 ring-slate-200">
                {addon}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="area-heading" className="py-10">
          <h2 id="area-heading" className="text-2xl font-semibold">
            Service area
          </h2>
          <p className="mt-3 text-slate-600">
            Serving Austin, TX. ZIP codes and exact radius: [ZIP_LIST] / [RADIUS_MI]
            miles from [HOME_BASE_CITY].
          </p>
        </section>

        <section aria-labelledby="reviews-heading" className="py-10">
          <h2 id="reviews-heading" className="text-2xl font-semibold">
            Reviews
          </h2>
          <p className="mt-3 text-slate-600">
            [REVIEWS_PLACEHOLDER — provide approved review text before launch.]
          </p>
        </section>

        <section aria-labelledby="contact-heading" id="contact" className="py-10">
          <h2 id="contact-heading" className="text-2xl font-semibold">
            Contact
          </h2>
          <p className="mt-3 text-slate-600">
            [CONTACT EMAIL] · [PHONE] · Austin, TX · Hours: [HOURS] · Time zone:
            [TIMEZONE]
          </p>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white px-5 py-8 text-sm text-slate-600">
        <div className="mx-auto max-w-5xl">
          [LEGAL BUSINESS NAME] · [PRIVACY POLICY LINK] · [TERMS LINK] · [SMS CONSENT TEXT]
        </div>
      </footer>
    </div>
  );
}
