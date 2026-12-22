import type { Metadata } from "next";
import Link from "next/link";
import { DashboardDemoNotice } from "@/components/dashboard/dashboard-demo-notice";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { DEMO_NOTIFICATIONS } from "@/lib/dashboard-demo-data";

export const metadata: Metadata = {
  title: "Notifications",
  description: "Customer in-app notification history preview.",
};

export default function CustomerNotificationsPage() {
  return (
    <div className="space-y-8">
      <DashboardDemoNotice role="customer" />
      <DashboardPageHeader
        eyebrow="Notifications"
        title="Your in-app notification history."
        description="Only the five confirmed MVP notification event types are shown. Read and Unread records are viewable, and only the owning customer may mark a notification as Read."
      />

      <section aria-labelledby="notifications-title" className="space-y-4">
        <h2 id="notifications-title" className="font-serif text-2xl text-ink">
          Demo notifications ({DEMO_NOTIFICATIONS.length})
        </h2>
        <DataTable
          caption="Demo customer notifications — created only by backend services in production"
          getRowKey={(notification) => notification.id}
          rows={DEMO_NOTIFICATIONS}
          columns={[
            {
              key: "event",
              header: "Event type",
              render: (n) => <span className="font-semibold">{n.eventType}</span>,
            },
            { key: "message", header: "Message", render: (n) => n.message },
            {
              key: "booking",
              header: "Booking reference",
              render: (n) => (
                <Link
                  href={`/customer/bookings/${n.bookingId}`}
                  className="font-semibold text-brand hover:underline"
                >
                  {n.bookingId}
                </Link>
              ),
            },
            { key: "date", header: "Created", render: (n) => n.createdAt },
            {
              key: "state",
              header: "Read state",
              render: (n) => <StatusBadge label={n.readState} />,
            },
            {
              key: "action",
              header: "Action preview",
              render: (n) =>
                n.readState === "Unread" ? (
                  <button type="button" className="btn-secondary min-h-[2.25rem] px-3 py-1 text-xs" disabled>
                    Mark as read
                  </button>
                ) : (
                  <span className="text-xs text-ink-muted">Already read</span>
                ),
            },
          ]}
        />
        <p className="field-hint">
          Notification creation is system-only for Confirmed lifecycle events; no email or
          SMS channel is in MVP. No custom status, delete, or bulk-update control is shown.
        </p>
      </section>
    </div>
  );
}
