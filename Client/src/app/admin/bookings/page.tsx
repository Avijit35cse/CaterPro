import type { Metadata } from "next";
import { DashboardDemoNotice } from "@/components/dashboard/dashboard-demo-notice";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { SearchIcon } from "@/components/ui/icons";
import { DEMO_BOOKINGS, DEMO_PAYMENT_ATTEMPTS } from "@/lib/dashboard-demo-data";
import { formatBdt } from "@/lib/format";

export const metadata: Metadata = {
  title: "Admin Bookings",
  description: "Platform-wide admin booking and transaction monitoring preview.",
};

const FILTER_FIELDS = [
  { id: "adm-search", label: "Customer name / manager", placeholder: "Search term" },
  { id: "adm-date", label: "Event date", placeholder: "Date filter" },
  { id: "adm-status", label: "Booking status", placeholder: "All statuses" },
  { id: "adm-progress", label: "Event progress", placeholder: "All progress states" },
  { id: "adm-payment", label: "Payment status", placeholder: "All payment outcomes" },
];

export default function AdminBookingsPage() {
  const awaitingPayment = DEMO_BOOKINGS.filter(
    (b) =>
      b.bookingStatus === "Confirmed" &&
      b.eventProgress === "Completed" &&
      b.paymentOutcome !== "Paid (verified demo)",
  );

  return (
    <div className="space-y-8">
      <DashboardDemoNotice role="admin" />
      <DashboardPageHeader
        eyebrow="Platform booking oversight"
        title="Bookings and transactions."
        description="Platform-wide read-only preview. Booking status, event progress, individual attempt status, and booking payment outcome are kept separate; no exception status transitions are offered."
      />

      <section className="surface-card p-5 sm:p-6" aria-labelledby="admin-filters-title">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="admin-filters-title" className="text-base font-bold text-ink">
              Search and filters (inactive preview)
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Customer name, manager, event date, payment status, booking status, and event
              progress filters are documented backend query controls.
            </p>
          </div>
          <span className="demo-badge w-fit">Inactive preview</span>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {FILTER_FIELDS.map((field) => (
            <div key={field.id}>
              <label htmlFor={field.id} className="field-label">
                {field.label}
              </label>
              <div className="relative">
                {field.id === "adm-search" && (
                  <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                )}
                <input
                  id={field.id}
                  type={field.id === "adm-date" ? "date" : "text"}
                  className={`field-input ${field.id === "adm-search" ? "pl-10" : ""}`}
                  placeholder={field.placeholder}
                  disabled
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="admin-bookings-title" className="space-y-4">
        <h2 id="admin-bookings-title" className="font-serif text-2xl text-ink">
          Demo platform bookings ({DEMO_BOOKINGS.length})
        </h2>
        <DataTable
          caption="Demo platform-wide bookings — no live records loaded"
          getRowKey={(booking) => booking.id}
          rows={DEMO_BOOKINGS}
          columns={[
            {
              key: "customer",
              header: "Customer / manager",
              render: (b) => (
                <div>
                  <p className="font-semibold">{b.customerLabel}</p>
                  <p className="text-xs text-ink-muted">{b.managerLabel}</p>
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
          ]}
        />
        <p className="field-hint">
          No exceptional status-change control is provided. Admin handling of reported booking
          issues and inappropriate/fraudulent activity requires approved policies; report
          fields, categories, status values, actor permissions, and resolution rules are
          PENDING.
        </p>
      </section>

      <section aria-labelledby="admin-awaiting-title" className="space-y-4">
        <h2 id="admin-awaiting-title" className="font-serif text-2xl text-ink">
          Completed bookings awaiting payment
        </h2>
        <DataTable
          caption="Demo awaiting-payment list"
          getRowKey={(booking) => booking.id}
          rows={awaitingPayment}
          empty="No completed demo bookings are awaiting payment."
          columns={[
            { key: "ref", header: "Booking", render: (b) => b.id },
            { key: "customer", header: "Customer", render: (b) => b.customerLabel },
            { key: "manager", header: "Manager", render: (b) => b.managerLabel },
            { key: "total", header: "Snapshot total", render: (b) => formatBdt(b.totalSnapshotAmount) },
            {
              key: "progress",
              header: "Event progress",
              render: (b) => <StatusBadge label={b.eventProgress} />,
            },
          ]}
        />
        <p className="field-hint">
          Confirmed + Completed with no verified successful payment. Failed attempts do not
          remove a booking from this view unless a later attempt is successfully verified.
        </p>
      </section>

      <section aria-labelledby="admin-transactions-title" className="space-y-4">
        <div>
          <h2 id="admin-transactions-title" className="font-serif text-2xl text-ink">
            Transaction monitoring preview
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Read-only attempt monitoring. Failed attempts are excluded from Revenue Received,
            and Refunded status (where present) is display/monitoring only with no refund
            initiation or approval workflow.
          </p>
        </div>
        <DataTable
          caption="Demo payment attempts — no live transactions"
          getRowKey={(attempt) => attempt.id}
          rows={DEMO_PAYMENT_ATTEMPTS}
          columns={[
            { key: "booking", header: "Booking", render: (a) => a.bookingId },
            {
              key: "parties",
              header: "Customer / manager",
              render: (a) => (
                <div>
                  <p className="font-semibold">{a.customerLabel}</p>
                  <p className="text-xs text-ink-muted">{a.managerLabel}</p>
                </div>
              ),
            },
            { key: "amount", header: "Amount", render: (a) => formatBdt(a.amount) },
            { key: "method", header: "Payment method", render: (a) => a.paymentMethod },
            {
              key: "attempt",
              header: "Attempt status",
              render: (a) => <StatusBadge label={a.attemptStatus} />,
            },
            {
              key: "internal",
              header: "Internal transaction ID",
              render: (a) => <span className="font-mono text-xs">{a.internalTransactionId}</span>,
            },
            { key: "stripe", header: "Stripe identifier", render: (a) => a.stripeIdentifier },
            { key: "date", header: "Created", render: (a) => a.createdAt },
          ]}
        />
        <p className="field-hint">
          Admins cannot manually mark payments as paid, initiate payments, or start refunds.
          Payment-method values and Stripe identifier response details remain PENDING.
        </p>
      </section>
    </div>
  );
}
