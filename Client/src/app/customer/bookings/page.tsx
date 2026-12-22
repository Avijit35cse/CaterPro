import type { Metadata } from "next";
import Link from "next/link";
import { DashboardDemoNotice } from "@/components/dashboard/dashboard-demo-notice";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ArrowRightIcon } from "@/components/ui/icons";
import { DEMO_BOOKINGS } from "@/lib/dashboard-demo-data";
import { formatBdt } from "@/lib/format";

export const metadata: Metadata = {
  title: "My Bookings",
  description: "Customer booking list preview.",
};

export default function CustomerBookingsPage() {
  return (
    <div className="space-y-8">
      <DashboardDemoNotice role="customer" />
      <DashboardPageHeader
        eyebrow="My bookings"
        title="Booking requests and details."
        description="Own booking records only. Booking status, event progress, and payment outcome are displayed separately, with the immutable booking-time snapshot total."
      />

      <section aria-labelledby="customer-bookings-title" className="space-y-4">
        <h2 id="customer-bookings-title" className="font-serif text-2xl text-ink">
          Demo booking list ({DEMO_BOOKINGS.length})
        </h2>
        <DataTable
          caption="Demo customer bookings — ownership filtering will be enforced by the backend"
          getRowKey={(booking) => booking.id}
          rows={DEMO_BOOKINGS}
          columns={[
            {
              key: "package",
              header: "Package",
              render: (b) => (
                <div>
                  <p className="font-semibold">{b.packageName}</p>
                  <p className="text-xs text-ink-muted">{b.eventType}</p>
                </div>
              ),
            },
            { key: "date", header: "Event date", render: (b) => b.eventDate },
            {
              key: "guests",
              header: "Guest count",
              render: (b) => `${b.guestCount} guests`,
            },
            {
              key: "total",
              header: "Total (snapshot)",
              render: (b) => formatBdt(b.totalSnapshotAmount),
            },
            {
              key: "status",
              header: "Booking status",
              render: (b) => <StatusBadge label={b.bookingStatus} />,
            },
            {
              key: "progress",
              header: "Event progress",
              render: (b) => <StatusBadge label={b.eventProgress} />,
            },
            {
              key: "payment",
              header: "Payment outcome",
              render: (b) => <StatusBadge label={b.paymentOutcome} />,
            },
            {
              key: "details",
              header: "Details",
              render: (b) => (
                <Link
                  href={`/customer/bookings/${b.id}`}
                  className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
                >
                  Open
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              ),
            },
          ]}
        />
        <p className="field-hint">
          No client-side status filtering is applied here. Ownership and query behavior will
          come from the backend customer bookings endpoint.
        </p>
      </section>
    </div>
  );
}
