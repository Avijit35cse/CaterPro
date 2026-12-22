import type { Metadata } from "next";
import { DashboardDemoNotice } from "@/components/dashboard/dashboard-demo-notice";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";

export const metadata: Metadata = {
  title: "Business Profile",
  description: "Catering manager personal and business profile preview.",
};

const PERSONAL_FIELDS = [
  { id: "mgr-name", label: "Personal name", placeholder: "Demo name placeholder" },
  { id: "mgr-email", label: "Email address", placeholder: "Not shown in demo" },
  { id: "mgr-phone", label: "Contact number", placeholder: "Not shown in demo" },
];

const BUSINESS_FIELDS = [
  { id: "biz-name", label: "Business name", placeholder: "Demo business name placeholder" },
  { id: "biz-address", label: "Business address", placeholder: "Not shown in demo" },
];

export default function ManagerProfilePage() {
  return (
    <div className="space-y-8">
      <DashboardDemoNotice role="manager" />
      <DashboardPageHeader
        eyebrow="Business profile"
        title="Personal and business information."
        description="Layout preview for permitted profile and business fields. No profile data is loaded or saved, and privileged fields are excluded."
      />

      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <section className="surface-card space-y-5 p-6 sm:p-8" aria-labelledby="personal-title">
          <h2 id="personal-title" className="font-serif text-2xl text-ink">
            Personal details preview
          </h2>
          {PERSONAL_FIELDS.map((field) => (
            <div key={field.id}>
              <label htmlFor={field.id} className="field-label">
                {field.label}
              </label>
              <input
                id={field.id}
                type={field.id === "mgr-email" ? "email" : "text"}
                className="field-input"
                placeholder={field.placeholder}
                disabled
              />
            </div>
          ))}
          <div>
            <span className="field-label">Profile image</span>
            <div className="rounded-xl border border-dashed border-line bg-[#faf4eb] px-4 py-5 text-sm text-ink-muted">
              No demo image selected. Image upload is not connected.
            </div>
          </div>
        </section>

        <section className="surface-card space-y-5 p-6 sm:p-8" aria-labelledby="business-title">
          <h2 id="business-title" className="font-serif text-2xl text-ink">
            Business details preview
          </h2>
          {BUSINESS_FIELDS.map((field) => (
            <div key={field.id}>
              <label htmlFor={field.id} className="field-label">
                {field.label}
              </label>
              <input
                id={field.id}
                type="text"
                className="field-input"
                placeholder={field.placeholder}
                disabled
              />
            </div>
          ))}
          <div>
            <label htmlFor="biz-description" className="field-label">
              Business description
            </label>
            <textarea
              id="biz-description"
              rows={4}
              className="field-input"
              placeholder="Demo business description placeholder"
              disabled
            />
          </div>
          <div>
            <span className="field-label">Business image</span>
            <div className="rounded-xl border border-dashed border-line bg-[#faf4eb] px-4 py-5 text-sm text-ink-muted">
              No demo image selected. Image upload is not connected.
            </div>
          </div>
          <button type="button" className="btn-primary" disabled>
            Save profile changes
          </button>
          <p className="field-hint">
            No changes are saved. Role, package pricing, payment fields, and privileged flags
            are not editable here.
          </p>
        </section>
      </div>
    </div>
  );
}
