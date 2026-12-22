import type { Metadata } from "next";
import { DashboardDemoNotice } from "@/components/dashboard/dashboard-demo-notice";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { InfoIcon } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "My Profile",
  description: "Customer profile management preview.",
};

const PROFILE_FIELDS = [
  { id: "customer-name", label: "Name", placeholder: "Demo name placeholder" },
  { id: "customer-email", label: "Email address", placeholder: "Not shown in demo" },
  { id: "customer-phone", label: "Contact number", placeholder: "Not shown in demo" },
  { id: "customer-address", label: "Contact / address information", placeholder: "Not shown in demo" },
];

export default function CustomerProfilePage() {
  return (
    <div className="space-y-8">
      <DashboardDemoNotice role="customer" />
      <DashboardPageHeader
        eyebrow="My profile"
        title="Customer account information."
        description="Layout preview for permitted personal profile fields. No profile data is loaded, validated, or saved."
      />

      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <section className="surface-card p-6 sm:p-8" aria-labelledby="profile-form-title">
          <h2 id="profile-form-title" className="font-serif text-2xl text-ink">
            Profile details preview
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            Fields are disabled. The backend will enforce an allowed-field allowlist and
            ownership checks before saving.
          </p>

          <div className="mt-6 space-y-5">
            {PROFILE_FIELDS.map((field) => (
              <div key={field.id}>
                <label htmlFor={field.id} className="field-label">
                  {field.label}
                </label>
                <input
                  id={field.id}
                  type={field.id === "customer-email" ? "email" : "text"}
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

            <button type="button" className="btn-primary" disabled>
              Save profile changes
            </button>
            <p className="field-hint">
              No changes are saved. Role, password, pricing, and payment fields are not
              editable in this profile preview.
            </p>
          </div>
        </section>

        <aside className="space-y-6">
          <section className="surface-card p-6 sm:p-7" aria-labelledby="role-context-title">
            <h2 id="role-context-title" className="font-serif text-2xl text-ink">
              Role context
            </h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex justify-between gap-4 border-b border-line pb-4">
                <dt className="text-ink-muted">Demo role</dt>
                <dd className="font-semibold text-ink">Customer</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-muted">Role changes</dt>
                <dd className="font-semibold text-ink">Not self-editable</dd>
              </div>
            </dl>
            <p className="field-hint mt-5">
              Catering Manager access requires a Customer Manager-access request followed
              by Admin approval. Request form fields, documents, and approval criteria are
              PENDING and are not presented here.
            </p>
          </section>

          <div className="status-note flex gap-3" role="note">
            <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
            <p>
              <strong>No authentication session is active.</strong> This page does not
              read or modify an account.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
