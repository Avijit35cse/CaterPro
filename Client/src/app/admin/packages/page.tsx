import type { Metadata } from "next";
import { ConfirmationDialog } from "@/components/dashboard/confirmation-dialog";
import { DashboardDemoNotice } from "@/components/dashboard/dashboard-demo-notice";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DataTable } from "@/components/dashboard/data-table";
import { DEMO_MANAGER_PACKAGES } from "@/lib/dashboard-demo-data";
import { formatBdt } from "@/lib/format";

export const metadata: Metadata = {
  title: "Admin Packages",
  description: "Platform-wide admin package oversight preview.",
};

export default function AdminPackagesPage() {
  return (
    <div className="space-y-8">
      <DashboardDemoNotice role="admin" />
      <DashboardPageHeader
        eyebrow="Package oversight"
        title="Packages across the platform."
        description="Admin moderation and management layout preview. Manager-controlled availabilityStatus and Admin-controlled visibility are separate fields; exact values, transitions, and listing effects remain PENDING."
      />

      <section aria-labelledby="admin-packages-title" className="space-y-4">
        <h2 id="admin-packages-title" className="font-serif text-2xl text-ink">
          Demo packages ({DEMO_MANAGER_PACKAGES.length})
        </h2>
        <DataTable
          caption="Demo platform packages — no live catalog loaded"
          getRowKey={(pkg) => pkg.id}
          rows={DEMO_MANAGER_PACKAGES}
          columns={[
            {
              key: "package",
              header: "Package",
              render: (pkg) => (
                <div>
                  <p className="font-semibold">{pkg.name}</p>
                  <p className="text-xs text-ink-muted">{pkg.category} · {pkg.id}</p>
                </div>
              ),
            },
            { key: "manager", header: "Catering manager", render: (pkg) => pkg.managerLabel },
            { key: "price", header: "Price per person", render: (pkg) => formatBdt(pkg.pricePerPerson) },
            { key: "minGuests", header: "Minimum guests", render: (pkg) => pkg.minimumGuestCount },
            {
              key: "availability",
              header: "Availability (Manager)",
              render: () => "Pending definition",
            },
            {
              key: "visibility",
              header: "Visibility (Admin)",
              render: () => "Pending definition",
            },
            {
              key: "actions",
              header: "Moderation",
              render: (pkg) => (
                <div className="flex flex-wrap items-start gap-3">
                  <button type="button" className="btn-secondary min-h-[2.25rem] px-3 py-1 text-xs" disabled>
                    Update
                  </button>
                  <ConfirmationDialog
                    triggerLabel="Remove preview"
                    title={`Remove demo package ${pkg.name}?`}
                    description="Removal must preserve historical booking records and price snapshots."
                    confirmLabel="Confirm removal"
                    previewNote="No package is removed and no visibility value is changed. No confirmed visibility enum or cascade delete is assumed."
                  />
                </div>
              ),
            },
          ]}
        />
        <p className="field-hint">
          No Admin package-create endpoint is defined in the API contract. No visibility or
          availability values or toggles are invented; Admin controls visibility while
          Managers control availabilityStatus.
        </p>
      </section>
    </div>
  );
}
