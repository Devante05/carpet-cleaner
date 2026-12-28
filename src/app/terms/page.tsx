import {
  LegalList,
  LegalPage,
  LegalSection,
} from "@/components/legal-page";
import { business } from "@/lib/business";

export const metadata = {
  title: "Terms of Service",
  description:
    "The terms that apply when you request or receive carpet cleaning services from Williams Carpet Cleaning in Austin, TX.",
};

export default function TermsPage() {
  const { radiusMiles, baseZip, city, state } = business.serviceArea;

  return (
    <LegalPage title="Terms of Service" effectiveDate="December 26, 2026">
      <LegalSection title="Overview">
        <p>
          These Terms of Service (&ldquo;Terms&rdquo;) apply to this website
          and to carpet cleaning services requested from {business.legalName}{" "}
          (&ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;) in{" "}
          {city}, {state}. By using this website or submitting a booking
          request, you agree to these Terms. If you do not agree, please do not
          use the website or request service.
        </p>
      </LegalSection>

      <LegalSection title="Booking requests">
        <p>
          Submitting the booking form is a request for service — it is not a
          confirmed appointment. An appointment is confirmed only after we
          contact you by phone or email and confirm the date and arrival window.
          We may decline a request or suggest a different time, including when a
          requested window is no longer available or the address is outside our
          service area.
        </p>
      </LegalSection>

      <LegalSection title="Pricing and estimates">
        <LegalList
          items={[
            <>
              <strong className="font-semibold text-ink-900">
                Room-based cleaning:
              </strong>{" "}
              Standard Room Cleaning is $55 per room and Deep-Soil Cleaning is
              $75 per room, with a 3-room minimum ($165 and $225 respectively).
            </>,
            <>
              <strong className="font-semibold text-ink-900">
                Whole-Home Package:
              </strong>{" "}
              $325 flat for up to 6 rooms.
            </>,
            <>
              <strong className="font-semibold text-ink-900">Add-ons:</strong>{" "}
              pet urine/odor treatment ($35 per room), spot/stain treatment ($25
              per area), stair cleaning ($45 per flight), hallway ($30), and
              walk-in closet ($20).
            </>,
            <>
              <strong className="font-semibold text-ink-900">Room size:</strong>{" "}
              a standard room is up to 200 sq ft. Larger rooms are quoted before
              service.
            </>,
          ]}
        />
        <p>
          The estimated total shown when you submit a request, and in your
          confirmation email, is an estimate based on the information you
          provided. The final price is confirmed with you before work begins
          and may be adjusted if the actual space differs — for example,
          larger rooms, heavier soiling, extra rooms beyond the package, or
          add-ons you approve on site.
        </p>
      </LegalSection>

      <LegalSection title="Payment">
        <p>{business.paymentTerms}</p>
        <p>
          No payment is collected through this website. You are responsible for
          paying for services you approve and receive.
        </p>
      </LegalSection>

      <LegalSection title="Service area">
        <p>
          We serve homes within {radiusMiles} miles of {baseZip} in {city},{" "}
          {state}, covering the ZIP codes listed on our home page. Requests
          outside this area may be declined.
        </p>
      </LegalSection>

      <LegalSection title="Scheduling, changes, and cancellations">
        <p>
          If you need to reschedule or cancel, please contact us as soon as
          possible at{" "}
          <a
            href={business.phone.tel}
            className="font-semibold text-brand-700 hover:underline"
          >
            {business.phone.display}
          </a>{" "}
          or{" "}
          <a
            href={`mailto:${business.email}`}
            className="font-semibold text-brand-700 hover:underline"
          >
            {business.email}
          </a>
          . We may need to reschedule or cancel a visit because of unsafe
          conditions, lack of access to the areas being cleaned, equipment
          issues, or other circumstances beyond our control. If we need to
          reschedule, we will work with you to find a new time.
        </p>
      </LegalSection>

      <LegalSection title="Your responsibilities">
        <LegalList
          items={[
            "Give us accurate contact, address, and service details when you book.",
            "Provide safe access to the rooms and areas to be cleaned.",
            "Tell us before work begins about hazards, delicate or fragile items, pet accidents, or pre-existing damage in the work area.",
            "Secure pets and remove valuables and breakable items you do not want exposed to cleaning.",
          ]}
        />
      </LegalSection>

      <LegalSection title="Results">
        <p>
          We aim to meet professional carpet cleaning standards for every job.
          However, no cleaning method can guarantee complete removal of every
          stain, odor, or discoloration. Pre-existing damage, wear, or
          permanent stains may remain after cleaning. We will tell you what to
          expect before we start.
        </p>
      </LegalSection>

      <LegalSection title="Limitation of liability">
        <p>
          To the fullest extent permitted by law, {business.legalName} will not
          be liable for indirect, incidental, special, consequential, or
          punitive damages arising out of or relating to our services or this
          website. Our total liability for any claim relating to a cleaning is
          limited to the amount you paid for the cleaning that gave rise to the
          claim. Some jurisdictions do not allow certain limitations, so parts
          of this section may not apply to you.
        </p>
      </LegalSection>

      <LegalSection title="Website use">
        <p>
          The content on this website is provided for general information about
          our services and is not a binding offer. We work to keep pricing,
          availability, and other details accurate, but errors can occur;
          pricing and availability are confirmed with you before service. You
          agree not to misuse the website, interfere with its operation, or
          attempt to access areas of the site that are not intended for you.
        </p>
      </LegalSection>

      <LegalSection title="Governing law">
        <p>
          These Terms are governed by the laws of the State of Texas, without
          regard to its conflict-of-law rules. Any dispute relating to these
          Terms or our services will be brought in the state or federal courts
          located in Travis County, Texas, unless applicable law requires
          otherwise.
        </p>
      </LegalSection>

      <LegalSection title="Changes to these Terms">
        <p>
          We may update these Terms from time to time. When we do, we will
          revise the effective date at the top of this page. The Terms in effect
          when you request service apply to that request.
        </p>
      </LegalSection>

      <LegalSection title="Contact us">
        <p>
          {business.legalName}
          <br />
          {city}, {state}
          <br />
          Phone:{" "}
          <a
            href={business.phone.tel}
            className="font-semibold text-brand-700 hover:underline"
          >
            {business.phone.display}
          </a>
          <br />
          Email:{" "}
          <a
            href={`mailto:${business.email}`}
            className="font-semibold text-brand-700 hover:underline"
          >
            {business.email}
          </a>
        </p>
      </LegalSection>
    </LegalPage>
  );
}
