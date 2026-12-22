import type { Metadata } from "next";
import { InfoIcon, LocationIcon, MailIcon, PhoneIcon } from "@/components/ui/icons";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact information for CaterPro.",
};

const CHANNELS = [
  {
    label: "Email",
    placeholder: "To be published.",
    Icon: MailIcon,
  },
  {
    label: "Phone",
    placeholder: "To be published.",
    Icon: PhoneIcon,
  },
  {
    label: "Location / service area",
    placeholder: "To be published.",
    Icon: LocationIcon,
  },
];

export default function ContactPage() {
  return (
    <main id="main-content">
      <PageHeader
        kicker="Contact"
        title="Contact details will be published here."
        lead="Official CaterPro contact channels have not been published yet. Placeholders appear below until confirmed information is available."
      />

      <section className="container-shell grid gap-10 py-12 sm:py-16 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
        <div className="space-y-6">
          <div className="status-note flex gap-3" role="note">
            <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
            <p>
              <strong>No contact form is active.</strong> This page does not
              collect, transmit, or store messages, and no email or phone number
              is published yet.
            </p>
          </div>

          <div className="grid gap-4">
            {CHANNELS.map(({ label, placeholder, Icon }) => (
              <div key={label} className="surface-card flex gap-4 p-5">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                <div>
                  <h2 className="font-semibold text-ink">{label}</h2>
                  <p className="mt-1 text-sm text-ink-muted">{placeholder}</p>
                </div>
              </div>
            ))}
            <div className="surface-card p-5">
              <h2 className="font-semibold text-ink">Social channels</h2>
              <p className="mt-1 text-sm text-ink-muted">
                Social links will be published once confirmed.
              </p>
            </div>
          </div>
        </div>

        <div className="surface-card p-6 sm:p-8">
          <h2 className="font-serif text-2xl text-ink">Message form preview</h2>
          <p className="mt-2 text-sm leading-7 text-ink-muted">
            Inactive layout preview. Fields are disabled and no submission
            action is connected.
          </p>

          <div className="mt-6 space-y-5">
            <div>
              <label htmlFor="contact-name" className="field-label">
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                className="field-input"
                placeholder="Your name"
                disabled
              />
            </div>

            <div>
              <label htmlFor="contact-email" className="field-label">
                Email address
              </label>
              <input
                id="contact-email"
                type="email"
                autoComplete="email"
                className="field-input"
                placeholder="you@example.com"
                disabled
              />
            </div>

            <div>
              <label htmlFor="contact-message" className="field-label">
                Message
              </label>
              <textarea
                id="contact-message"
                rows={5}
                className="field-input"
                placeholder="Your message"
                disabled
              />
            </div>

            <button type="button" className="btn-primary" disabled>
              Send message
            </button>

            <p className="field-hint">
              Contact form submission is not available. No message is collected.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
