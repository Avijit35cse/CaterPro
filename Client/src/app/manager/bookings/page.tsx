import type { Metadata } from "next";
import Link from "next/link";
import { DashboardDemoNotice } from "@/components/dashboard/dashboard-demo-notice";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ArrowRightIcon, SearchIcon } from "@/components/ui/icons";
import { DEMO_BOOKINGS } from "@/lib/dashboard-demo-data";
import { formatBdt } from "@/lib/format";

export const metadata: Metadata = {
  title: "Manager Bookings",
  description: "Catering manager booking management preview.",
};

export default function ManagerBookingsPage() {
  return (
    <div className="space-y-8">
      <DashboardDemoNotice role="manager" />
      <DashboardPageHeader
        eyebrow="Booking management"
        title="Booking requests for your packages."
        description="Ownership-filtered view with read-only immutable snapshot totals. Accept/reject is limited to Pending requests and progress updates follow the normal confirmed sequence only."
      />

      <section className="surface-card p-5 sm:p-6" aria-labelledby="manager-filters-title">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="manager-filters-title" className="text-base font-bold text-ink">
              Search and filters (inactive preview)
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Booking status, event progress, and payment filters are planned backend query
              controls and are disabled here.
            </p>
          </div>
          <span className="demo-badge w-fit">Inactive preview</span>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="mgr-search" className="field-label">
              Search bookings
            </label>
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input id="mgr-search" type="search" className="field-input pl-10" disabled />
            </div>
          </div>
          <div>
            <label htmlFor="mgr-status" className="field-label">
              Booking status
            </label>
            <select id="mgr-status" className="field-input" disabled>
              <option>All statuses</option>
            </select>
          </div>
          <div>
            <label htmlFor="mgr-progress" className="field-label">
              Event progress
            </label>
            <select id="mgr-progress" className="field-input" disabled>
              <option>All progress states</option>
            </select>
          </div>
        </div>
      </section>

      <section aria-labelledby="manager-bookings-title" className="space-y-4">
        <h2 id="manager-bookings-title" className="font-serif text-2xl text-ink">
          Demo bookings ({DEMO_BOOKINGS.length})
        </h2>
        <DataTable
          caption="Demo manager bookings — no live records loaded"
          getRowKey={(booking) => booking.id}
          rows={DEMO_BOOKINGS}
          columns={[
            {
              key: "customer",
              header: "Customer",
              render: (b) => (
                <div>
                  <p className="font-semibold">{b.customerLabel}</p>
                  <p className="text-xs text-ink-muted">{b.id}</p>
                </div>
              ),
            },
            {
              key: "package",
              header: "Package / event",
              render: (b) => (
                <div>
                  <p className="font-semibold">{b.packageName}</p>
                  <p className="text-xs text-ink-muted">{b.eventType}</p>
                </div>
              ),
            },
            { key: "date", header: "Event date", render: (b) => b.eventDate },
            { key: "guests", header: "Guests", render: (b) => b.guestCount },
            {
              key: "total",
              header: "Snapshot total",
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
                  href={`/manager/bookings/${b.id}`}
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
          Prices and totals are read-only. No quotation, negotiation, or manual price override
          control is provided.
        </p>
      </section>
    </div>
  );
}
