import type { Metadata } from "next";
import { DashboardDemoNotice } from "@/components/dashboard/dashboard-demo-notice";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { EmptyState } from "@/components/dashboard/empty-state";

export const metadata: Metadata = {
  title: "Notifications",
  description: "Manager notifications scope note.",
};

export default function ManagerNotificationsPage() {
  return (
    <div className="space-y-8">
      <DashboardDemoNotice role="manager" />
      <DashboardPageHeader
        eyebrow="Notifications"
        title="Manager notification history is not defined."
        description="The confirmed MVP in-app notification history and read-state endpoints are scoped to Customers only. No Manager notification records or actions are invented here."
      />

      <EmptyState
        title="No Manager notification history in MVP"
        description="In-app notifications are created by backend services for affected customers on confirmed lifecycle events. No Manager notification-history endpoint, mark-as-read action, email, or SMS channel is defined in the authorization matrix."
      />
    </div>
  );
}
