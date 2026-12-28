import {
  LegalList,
  LegalPage,
  LegalSection,
} from "@/components/legal-page";
import { business } from "@/lib/business";

export const metadata = {
  title: "Privacy Policy",
  description:
    "How Williams Carpet Cleaning collects, uses, and protects the information you share when you request a cleaning or contact us.",
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" effectiveDate="December 26, 2026">
      <LegalSection title="Overview">
        <p>
          {business.legalName} (&ldquo;we,&rdquo; &ldquo;us,&rdquo; or
          &ldquo;our&rdquo;) provides residential carpet cleaning in{" "}
          {business.serviceArea.city}, {business.serviceArea.state}. This
          Privacy Policy explains what information we collect when you use this
          website, request a booking, or contact us, and how we use and protect
          it.
        </p>
      </LegalSection>

      <LegalSection title="Information we collect">
        <LegalList
          items={[
            <>
              <strong className="font-semibold text-ink-900">
                Information you give us.
              </strong>{" "}
              When you request a cleaning, we collect your name, phone number,
              email address, service address (street, unit, city, and ZIP code),
              the services and add-ons you select, your requested date and
              arrival window, and any notes you choose to include.
            </>,
            <>
              <strong className="font-semibold text-ink-900">
                Communications.
              </strong>{" "}
              If you call or email us, we keep the information you share so we
              can respond and keep records about your booking.
            </>,
            <>
              <strong className="font-semibold text-ink-900">
                Technical information.
              </strong>{" "}
              Our hosting provider may record standard technical data such as
              your IP address, browser type, and pages visited for security and
              performance purposes. We do not use this website for advertising,
              and we do not run advertising or analytics cookies.
            </>,
          ]}
        />
      </LegalSection>

      <LegalSection title="How we use information">
        <p>We use the information you provide to:</p>
        <LegalList
          items={[
            "Respond to booking requests and confirm appointments.",
            "Provide, schedule, and keep records of your cleaning service.",
            "Send booking confirmations and status updates by email.",
            "Contact you about your appointment or questions you ask.",
            "Protect the website and our booking system against spam, abuse, and fraud.",
            "Meet our legal and accounting obligations.",
          ]}
        />
        <p>
          We do not send SMS/text messages, and we do not sell or rent your
          personal information.
        </p>
      </LegalSection>

      <LegalSection title="Cookies">
        <p>
          This website does not use advertising or tracking cookies. The only
          cookies we set are essential sign-in cookies for the owner-only
          booking dashboard. Regular visitors do not receive these cookies.
        </p>
      </LegalSection>

      <LegalSection title="How we share information">
        <p>
          We share personal information only with service providers that help us
          run the website and our bookings, and only as needed to provide those
          services:
        </p>
        <LegalList
          items={[
            "Supabase — stores booking requests and powers the owner sign-in.",
            "Vercel — hosts this website.",
            "Resend — delivers booking confirmation and status emails.",
          ]}
        />
        <p>
          We may also disclose information if required by law, or when necessary
          to protect the rights, safety, or property of our business, our
          customers, or others.
        </p>
      </LegalSection>

      <LegalSection title="How long we keep information">
        <p>
          We keep booking and contact information for as long as needed to
          provide your service, maintain business records, resolve disputes,
          and meet legal obligations. After that, we delete or anonymize it.
        </p>
      </LegalSection>

      <LegalSection title="Security">
        <p>
          We use reasonable administrative, technical, and physical safeguards
          to protect the information we hold. No method of transmission or
          storage over the internet is completely secure, so we cannot guarantee
          absolute security. Please do not send payment card numbers or other
          sensitive financial information by email or through the booking form.
        </p>
      </LegalSection>

      <LegalSection title="Your choices">
        <p>
          You may ask us to access, correct, or delete the personal information
          we hold about you by calling or emailing us using the contact details
          below. We may need to keep certain records for legal or business
          purposes. Booking confirmation and status emails are part of the
          service, so we cannot stop those while a booking is active.
        </p>
        <p>
          We do not sell your personal information, and we do not process it
          for targeted advertising.
        </p>
      </LegalSection>

      <LegalSection title="Children’s privacy">
        <p>
          This website is not directed to children under 13, and we do not
          knowingly collect personal information from children.
        </p>
      </LegalSection>

      <LegalSection title="Changes to this policy">
        <p>
          We may update this Privacy Policy from time to time. When we do, we
          will revise the effective date at the top of this page. If we make
          material changes, we will take reasonable steps to let you know.
        </p>
      </LegalSection>

      <LegalSection title="Contact us">
        <p>
          {business.legalName}
          <br />
          {business.serviceArea.city}, {business.serviceArea.state}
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
