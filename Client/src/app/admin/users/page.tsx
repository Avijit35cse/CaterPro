import type { Metadata } from "next";
import { DashboardDemoNotice } from "@/components/dashboard/dashboard-demo-notice";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { SearchIcon } from "@/components/ui/icons";
import { DEMO_CUSTOMERS, DEMO_MANAGERS } from "@/lib/dashboard-demo-data";

export const metadata: Metadata = {
  title: "Admin Users",
  description: "Admin customer and manager account management preview.",
};

export default function AdminUsersPage() {
  return (
    <div className="space-y-8">
      <DashboardDemoNotice role="admin" />
      <DashboardPageHeader
        eyebrow="User governance"
        title="Customers and catering managers."
        description="Admin-only account lists. Role changes and manager activation/deactivation are shown as inactive previews because approval criteria, audit metadata, and deactivation effects are PENDING."
      />

      <section className="surface-card p-5 sm:p-6" aria-labelledby="user-search-title">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="user-search-title" className="text-base font-bold text-ink">
              Search preview
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Search by name or email is planned through backend queries. No client-side
              authoritative filtering is applied.
            </p>
          </div>
          <span className="demo-badge w-fit">Inactive preview</span>
        </div>
        <div className="mt-4 max-w-md">
          <label htmlFor="admin-user-search" className="field-label">
            Search customers or managers
          </label>
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input id="admin-user-search" type="search" className="field-input pl-10" disabled />
          </div>
        </div>
      </section>

      <section aria-labelledby="customers-title" className="space-y-4">
        <h2 id="customers-title" className="font-serif text-2xl text-ink">
          Demo customers ({DEMO_CUSTOMERS.length})
        </h2>
        <DataTable
          caption="Demo customer accounts — no auth secrets shown"
          getRowKey={(user) => user.id}
          rows={DEMO_CUSTOMERS}
          columns={[
            { key: "label", header: "Customer", render: (u) => <span className="font-semibold">{u.label}</span> },
            { key: "contact", header: "Contact", render: (u) => u.contactPlaceholder },
            { key: "role", header: "Role", render: (u) => <StatusBadge label={u.role} tone="neutral" /> },
            { key: "joined", header: "Joined", render: (u) => u.joinedAt },
            { key: "bookings", header: "Demo bookings", render: (u) => u.bookingCount ?? 0 },
            {
              key: "roleAction",
              header: "Role management",
              render: () => (
                <button type="button" className="btn-secondary min-h-[2.25rem] px-3 py-1 text-xs" disabled>
                  Change role (not connected)
                </button>
              ),
            },
          ]}
        />
      </section>

      <section aria-labelledby="managers-title" className="space-y-4">
        <h2 id="managers-title" className="font-serif text-2xl text-ink">
          Demo catering managers ({DEMO_MANAGERS.length})
        </h2>
        <DataTable
          caption="Demo catering manager accounts"
          getRowKey={(user) => user.id}
          rows={DEMO_MANAGERS}
          columns={[
            { key: "label", header: "Manager", render: (u) => <span className="font-semibold">{u.label}</span> },
            { key: "contact", header: "Contact", render: (u) => u.contactPlaceholder },
            { key: "role", header: "Role", render: (u) => <StatusBadge label={u.role} tone="info" /> },
            { key: "joined", header: "Joined", render: (u) => u.joinedAt },
            { key: "bookings", header: "Demo bookings", render: (u) => u.bookingCount ?? 0 },
            {
              key: "activation",
              header: "Account state preview",
              render: () => (
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="btn-secondary min-h-[2.25rem] px-3 py-1 text-xs" disabled>
                    Deactivate
                  </button>
                  <button type="button" className="btn-secondary min-h-[2.25rem] px-3 py-1 text-xs" disabled>
                    Activate
                  </button>
                </div>
              ),
            },
          ]}
        />
        <p className="field-hint">
          No activation/deactivation action is connected. Exact session, authorization,
          dashboard, package, booking, and display effects of manager deactivation are PENDING.
          Self-role changes are forbidden; Manager grants should follow the Admin-controlled
          request/approval workflow.
        </p>
      </section>
    </div>
  );
}
