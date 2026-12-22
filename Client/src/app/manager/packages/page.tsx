import type { Metadata } from "next";
import Link from "next/link";
import { ConfirmationDialog } from "@/components/dashboard/confirmation-dialog";
import { DashboardDemoNotice } from "@/components/dashboard/dashboard-demo-notice";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DataTable } from "@/components/dashboard/data-table";
import { DEMO_MANAGER_PACKAGES } from "@/lib/dashboard-demo-data";
import { formatBdt } from "@/lib/format";

export const metadata: Metadata = {
  title: "My Packages",
  description: "Catering manager package catalog preview.",
};

export default function ManagerPackagesPage() {
  return (
    <div className="space-y-8">
      <DashboardDemoNotice role="manager" />
      <DashboardPageHeader
        eyebrow="My packages"
        title="Your catering package catalog."
        description="Ownership-filtered package list preview. Manager-controlled availabilityStatus and Admin-controlled visibility are separate fields whose allowed values remain PENDING."
        actions={
          <Link href="/manager/packages/new" className="btn-primary w-fit">
            New package preview
          </Link>
        }
      />

      <section aria-labelledby="manager-packages-title" className="space-y-4">
        <h2 id="manager-packages-title" className="font-serif text-2xl text-ink">
          Demo packages ({DEMO_MANAGER_PACKAGES.length})
        </h2>
        <DataTable
          caption="Demo manager-owned packages — no live catalog loaded"
          getRowKey={(pkg) => pkg.id}
          rows={DEMO_MANAGER_PACKAGES}
          columns={[
            {
              key: "name",
              header: "Package",
              render: (pkg) => (
                <div>
                  <p className="font-semibold">{pkg.name}</p>
                  <p className="text-xs text-ink-muted">{pkg.category} · {pkg.id}</p>
                </div>
              ),
            },
            {
              key: "price",
              header: "Price per person",
              render: (pkg) => formatBdt(pkg.pricePerPerson),
            },
            {
              key: "minGuests",
              header: "Minimum guests",
              render: (pkg) => pkg.minimumGuestCount,
            },
            {
              key: "linked",
              header: "Linked bookings",
              render: (pkg) => pkg.linkedBookingCount,
            },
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
              header: "Manage",
              render: (pkg) => (
                <div className="flex flex-wrap items-start gap-3">
                  <Link
                    href={`/manager/packages/${pkg.id}/edit`}
                    className="font-semibold text-brand hover:underline"
                  >
                    Edit
                  </Link>
                  <ConfirmationDialog
                    triggerLabel="Delete preview"
                    title={`Delete demo package ${pkg.name}?`}
                    description={`Demo safeguard check: ${pkg.linkedBookingCount} linked demo booking(s) reference this package.`}
                    confirmLabel="Confirm deletion"
                    previewNote="No deletion is performed. Deletion must be blocked or safely handled when linked bookings exist so historical booking records remain intact."
                  />
                </div>
              ),
            },
          ]}
        />
        <p className="field-hint">
          No visibility or availability values are invented. Package price changes apply only
          to future bookings once connected; existing booking snapshots stay immutable.
        </p>
      </section>
    </div>
  );
}
