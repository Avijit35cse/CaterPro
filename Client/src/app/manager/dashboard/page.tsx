import type { Metadata } from "next";
import Link from "next/link";
import { DashboardDemoNotice } from "@/components/dashboard/dashboard-demo-notice";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { SummaryCard } from "@/components/dashboard/summary-card";
import { ArrowRightIcon } from "@/components/ui/icons";
import {
  DEMO_BOOKINGS,
  DEMO_MANAGER_PACKAGES,
  DEMO_PAYMENT_ATTEMPTS,
} from "@/lib/dashboard-demo-data";
import { formatBdt } from "@/lib/format";

export const metadata: Metadata = {
  title: "Manager Dashboard",
  description: "Catering manager operational and revenue summary preview.",
};

export default function ManagerDashboardPage() {
  const totalPackages = DEMO_MANAGER_PACKAGES.length;
  const totalBookings = DEMO_BOOKINGS.length;
  const confirmed = DEMO_BOOKINGS.filter((b) => b.bookingStatus === "Confirmed").length;
  const completed = DEMO_BOOKINGS.filter((b) => b.eventProgress === "Completed").length;
  const revenueReceived = DEMO_PAYMENT_ATTEMPTS.filter((a) => a.attemptStatus === "Paid").reduce(
    (sum, attempt) => sum + attempt.amount,
    0,
  );
  const failedAttempts = DEMO_PAYMENT_ATTEMPTS.filter((a) => a.attemptStatus === "Failed").length;
  const awaitingPayment = DEMO_BOOKINGS.filter(
    (b) =>
      b.bookingStatus === "Confirmed" &&
      b.eventProgress === "Completed" &&
      b.paymentOutcome !== "Paid (verified demo)",
  );

  return (
    <div className="space-y-8">
      <DashboardDemoNotice role="manager" />
      <DashboardPageHeader
        eyebrow="Manager overview"
        title="Your catering operations at a glance."
        description="Revenue Received counts only backend-verified successful payments. Failed attempts and completed events awaiting payment are shown separately."
        actions={
          <Link href="/manager/bookings" className="btn-primary w-fit">
            Review bookings
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        }
      />

      <section aria-labelledby="manager-summary-title">
        <h2 id="manager-summary-title" className="mb-4 text-base font-bold text-ink">
          Demo summary metrics
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <SummaryCard label="Total packages" value={totalPackages} hint="Demo manager-owned catalog" />
          <SummaryCard label="Total booking requests" value={totalBookings} hint="Demo own-package bookings" />
          <SummaryCard label="Confirmed bookings" value={confirmed} hint="Booking Status = Confirmed" />
          <SummaryCard label="Completed events" value={completed} hint="Event Progress = Completed" />
          <SummaryCard
            label="Revenue Received"
            value={formatBdt(revenueReceived)}
            hint="Backend-verified successful payments only"
          />
          <SummaryCard
            label="Awaiting payment"
            value={awaitingPayment.length}
            hint={`Completed events with no verified payment · ${failedAttempts} failed demo attempt(s) excluded from revenue`}
          />
        </div>
      </section>

      <section aria-labelledby="awaiting-title" className="space-y-4">
        <div>
          <h2 id="awaiting-title" className="font-serif text-2xl text-ink">
            Completed events awaiting payment
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Confirmed + Completed bookings with no verified successful payment. Failed attempts
            do not clear this list.
          </p>
        </div>
        <DataTable
          caption="Demo awaiting-payment view"
          getRowKey={(booking) => booking.id}
          rows={awaitingPayment}
          empty="No completed demo bookings are awaiting payment."
          columns={[
            {
              key: "booking",
              header: "Booking",
              render: (b) => (
                <div>
                  <p className="font-semibold">{b.packageName}</p>
                  <p className="text-xs text-ink-muted">{b.id} · {b.customerLabel}</p>
                </div>
              ),
            },
            { key: "date", header: "Event date", render: (b) => b.eventDate },
            { key: "total", header: "Snapshot total", render: (b) => formatBdt(b.totalSnapshotAmount) },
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
                <Link href={`/manager/bookings/${b.id}`} className="font-semibold text-brand hover:underline">
                  Open
                </Link>
              ),
            },
          ]}
        />
      </section>

      <section aria-labelledby="manager-recent-title" className="space-y-4">
        <h2 id="manager-recent-title" className="font-serif text-2xl text-ink">
          Recent booking requests
        </h2>
        <DataTable
          caption="Demo manager booking requests — status, progress, and payment shown separately"
          getRowKey={(booking) => booking.id}
          rows={DEMO_BOOKINGS.slice(0, 5)}
          columns={[
            {
              key: "booking",
              header: "Package / customer",
              render: (b) => (
                <div>
                  <p className="font-semibold">{b.packageName}</p>
                  <p className="text-xs text-ink-muted">{b.customerLabel}</p>
                </div>
              ),
            },
            { key: "event", header: "Event type", render: (b) => b.eventType },
            { key: "date", header: "Event date", render: (b) => b.eventDate },
            {
              key: "total",
              header: "Immutable total",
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
          Managers cannot mark payments as paid or modify booking price snapshots.
        </p>
      </section>
    </div>
  );
}
