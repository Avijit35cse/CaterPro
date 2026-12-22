import type { Metadata } from "next";
import { DashboardDemoNotice } from "@/components/dashboard/dashboard-demo-notice";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DataTable } from "@/components/dashboard/data-table";
import { EmptyState } from "@/components/dashboard/empty-state";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { DEMO_MANAGER_REQUESTS } from "@/lib/dashboard-demo-data";

export const metadata: Metadata = {
  title: "Manager Access Requests",
  description: "Admin manager access approval and rejection preview.",
};

export default function AdminManagerRequestsPage() {
  const pendingCount = DEMO_MANAGER_REQUESTS.filter((request) => request.status === "Pending").length;

  return (
    <div className="space-y-8">
      <DashboardDemoNotice role="admin" />
      <DashboardPageHeader
        eyebrow="Manager access governance"
        title="Manager access requests."
        description="Only an authorized Admin may review and decide a Customer's Manager-access request. Approval changes the user role from Customer to Manager; rejection leaves the user as Customer."
      />

      <section aria-labelledby="requests-title" className="space-y-4">
        <h2 id="requests-title" className="font-serif text-2xl text-ink">
          Demo requests ({DEMO_MANAGER_REQUESTS.length} · {pendingCount} pending)
        </h2>
        <DataTable
          caption="Demo manager-access requests — no decisions are recorded"
          getRowKey={(request) => request.id}
          rows={DEMO_MANAGER_REQUESTS}
          columns={[
            {
              key: "requester",
              header: "Requester",
              render: (r) => (
                <div>
                  <p className="font-semibold">{r.requesterLabel}</p>
                  <p className="text-xs text-ink-muted">{r.id}</p>
                </div>
              ),
            },
            { key: "submitted", header: "Submitted", render: (r) => r.submittedAt },
            {
              key: "status",
              header: "Request status",
              render: (r) => <StatusBadge label={r.status} />,
            },
            { key: "details", header: "Details placeholder", render: (r) => r.detailsPlaceholder },
            {
              key: "actions",
              header: "Decision preview",
              render: (r) =>
                r.status === "Pending" ? (
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="btn-secondary min-h-[2.25rem] px-3 py-1 text-xs" disabled>
                      Approve
                    </button>
                    <button type="button" className="btn-secondary min-h-[2.25rem] px-3 py-1 text-xs" disabled>
                      Reject
                    </button>
                  </div>
                ) : (
                  <span className="text-xs text-ink-muted">Demo decision recorded</span>
                ),
            },
          ]}
        />
        <p className="field-hint">
          Request form fields, required documents, approval criteria, processing timelines,
          and role-change audit metadata are PENDING. No approval criteria or policy is
          invented, customers cannot approve their own requests, and no decision is executed.
        </p>
      </section>

      <section aria-labelledby="documents-title">
        <h2 id="documents-title" className="mb-4 font-serif text-2xl text-ink">
          Supporting documents
        </h2>
        <EmptyState
          title="No request documents defined in MVP"
          description="Required documents and request detail fields are pending clarification. No upload control or supporting document list is shown."
        />
      </section>
    </div>
  );
}
