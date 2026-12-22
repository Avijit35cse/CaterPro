import type { Metadata } from "next";
import { ConfirmationDialog } from "@/components/dashboard/confirmation-dialog";
import { DashboardDemoNotice } from "@/components/dashboard/dashboard-demo-notice";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DataTable } from "@/components/dashboard/data-table";
import { DEMO_ADMIN_CATEGORIES } from "@/lib/dashboard-demo-data";

export const metadata: Metadata = {
  title: "Admin Categories",
  description: "Admin catering category management preview.",
};

export default function AdminCategoriesPage() {
  return (
    <div className="space-y-8">
      <DashboardDemoNotice role="admin" />
      <DashboardPageHeader
        eyebrow="Category management"
        title="Catering categories."
        description="Admin-only category CRUD layout preview. No category is created, updated, or deleted."
        actions={
          <button type="button" className="btn-primary w-fit" disabled>
            Create category (not connected)
          </button>
        }
      />

      <section aria-labelledby="categories-title" className="space-y-4">
        <h2 id="categories-title" className="font-serif text-2xl text-ink">
          Demo categories ({DEMO_ADMIN_CATEGORIES.length})
        </h2>
        <DataTable
          caption="Demo category records — no live taxonomy loaded"
          getRowKey={(category) => category.id}
          rows={DEMO_ADMIN_CATEGORIES}
          columns={[
            {
              key: "name",
              header: "Name",
              render: (c) => <span className="font-semibold">{c.name}</span>,
            },
            { key: "description", header: "Description", render: (c) => c.description },
            { key: "image", header: "Image / icon", render: (c) => c.imageOrIcon },
            {
              key: "edit",
              header: "Edit",
              render: () => (
                <button type="button" className="btn-secondary min-h-[2.25rem] px-3 py-1 text-xs" disabled>
                  Edit
                </button>
              ),
            },
            {
              key: "delete",
              header: "Delete",
              render: (c) => (
                <ConfirmationDialog
                  triggerLabel="Delete preview"
                  title={`Delete demo category ${c.name}?`}
                  description="Category deletion must be safely handled when packages reference this category so historical records remain intact."
                  confirmLabel="Confirm deletion"
                  previewNote="No category is deleted and no cascade delete is performed. Backend reference safeguards will be implemented separately."
                />
              ),
            },
          ]}
        />
        <p className="field-hint">
          Category name uniqueness and search semantics are PENDING; no uniqueness policy is
          assumed in this preview.
        </p>
      </section>
    </div>
  );
}
