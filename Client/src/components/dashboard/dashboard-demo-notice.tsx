import { DemoNotice } from "@/components/ui/demo-notice";
import type { DashboardRole } from "@/lib/dashboard-nav";

const ROLE_NOTES: Record<DashboardRole, string> = {
  customer:
    "This Customer workspace is a UI foundation using temporary demo data. Authentication, session, role protection, and backend APIs are not connected. No bookings, payments, reviews, profile changes, or notifications are real.",
  manager:
    "This Catering Manager workspace is a UI foundation using temporary demo data. Authentication, session, role protection, and backend APIs are not connected. No packages, booking decisions, progress updates, or profile changes are real.",
  admin:
    "This Admin workspace is a UI foundation using temporary demo data. Authentication, session, role protection, and backend APIs are not connected. No approvals, role changes, category/package edits, or booking actions are real.",
};

type DashboardDemoNoticeProps = {
  role: DashboardRole;
  extra?: string;
};

export function DashboardDemoNotice({ role, extra }: DashboardDemoNoticeProps) {
  return (
    <DemoNotice title="Demo dashboard preview — UI only">
      {ROLE_NOTES[role]}
      {extra ? ` ${extra}` : ""}
    </DemoNotice>
  );
}
