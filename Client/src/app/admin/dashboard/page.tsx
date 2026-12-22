import type { Metadata } from "next";
import Link from "next/link";
import { DashboardDemoNotice } from "@/components/dashboard/dashboard-demo-notice";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DataTable } from "@/components/dashboard/data-table";
import { SummaryCard } from "@/components/dashboard/summary-card";
import { ArrowRightIcon } from "@/components/ui/icons";
import {
  DEMO_BOOKINGS,
  DEMO_CUSTOMERS,
  DEMO_MANAGER_PACKAGES,
  DEMO_MANAGERS,
  DEMO_PAYMENT_ATTEMPTS,
} from "@/lib/dashboard-demo-data";
import { formatBdt } from "@/lib/format";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description: "Platform-wide administration summary preview.",
};

export default function AdminDashboardPage() {
  const completedEvents = DEMO_BOOKINGS.filter((b) => b.eventProgress === "Completed").length;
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
  ).length;

  const bookingsByManager = DEMO_MANAGERS.map((manager) => ({
    ...manager,
    totalBookings: DEMO_BOOKINGS.filter((b) => b.managerLabel === manager.label).length,
    packageCount:
      manager.label === "Demo Catering Partner A"
        ? DEMO_MANAGER_PACKAGES.slice(0, 2).length
        : DEMO_MANAGER_PACKAGES.slice(2).length,
  }));

  return (
    <div className="space-y-8">
      <DashboardDemoNotice role="admin" />
      <DashboardPageHeader
        eyebrow="Platform overview"
        title="Platform-wide activity at a glance."
        description="Demo statistics use backend-verified successful payments only for Revenue Received. Failed attempts and completed bookings awaiting payment are tracked separately."
        actions={
          <Link href="/admin/bookings" className="btn-primary w-fit">
            View bookings
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        }
      />

      <section aria-labelledby="admin-summary-title">
        <h2 id="admin-summary-title" className="mb-4 text-base font-bold text-ink">
          Demo platform metrics
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <SummaryCard label="Total customers" value={DEMO_CUSTOMERS.length} hint="Demo customer records" />
          <SummaryCard label="Total catering managers" value={DEMO_MANAGERS.length} hint="Demo approved managers" />
          <SummaryCard label="Total packages" value={DEMO_MANAGER_PACKAGES.length} hint="Demo platform catalog" />
          <SummaryCard label="Total bookings" value={DEMO_BOOKINGS.length} hint="Demo platform bookings" />
          <SummaryCard label="Completed events" value={completedEvents} hint="Event Progress = Completed" />
          <SummaryCard
            label="Revenue Received"
            value={formatBdt(revenueReceived)}
            hint={`Verified successful payments only · ${awaitingPayment} awaiting payment · ${failedAttempts} failed attempt(s) excluded`}
          />
        </div>
      </section>

      <section aria-labelledby="manager-totals-title" className="space-y-4">
        <div>
          <h2 id="manager-totals-title" className="font-serif text-2xl text-ink">
            Total bookings per Catering Manager
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Backend aggregation groups booking records by managerId. Demo values are shown for
            layout preview only.
          </p>
        </div>
        <DataTable
          caption="Demo aggregation grouped by manager"
          getRowKey={(manager) => manager.id}
          rows={bookingsByManager}
          columns={[
            { key: "manager", header: "Catering manager", render: (m) => m.label },
            { key: "packages", header: "Demo packages", render: (m) => m.packageCount },
            { key: "bookings", header: "Total bookings", render: (m) => m.totalBookings },
            { key: "joined", header: "Demo joined date", render: (m) => m.joinedAt },
          ]}
        />
      </section>
    </div>
  );
}
