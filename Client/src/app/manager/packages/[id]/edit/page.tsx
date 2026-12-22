import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmationDialog } from "@/components/dashboard/confirmation-dialog";
import { DashboardDemoNotice } from "@/components/dashboard/dashboard-demo-notice";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { PackageEditorPreview } from "@/components/dashboard/package-editor-preview";
import {
  DEMO_MANAGER_PACKAGES,
  getDemoManagerPackageById,
} from "@/lib/dashboard-demo-data";

type EditPackageProps = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  return DEMO_MANAGER_PACKAGES.map((pkg) => ({ id: pkg.id }));
}

export async function generateMetadata({ params }: EditPackageProps): Promise<Metadata> {
  const { id } = await params;
  const pkg = getDemoManagerPackageById(id);
  return { title: pkg ? `Edit ${pkg.name} (Demo)` : "Package not found" };
}

export default async function ManagerEditPackagePage({ params }: EditPackageProps) {
  const { id } = await params;
  const pkg = getDemoManagerPackageById(id);
  if (!pkg) notFound();

  return (
    <div className="space-y-8">
      <DashboardDemoNotice role="manager" />
      <DashboardPageHeader
        eyebrow="Package management"
        title={`Edit ${pkg.name}`}
        description="Local draft editor pre-filled with demo data. No updates or deletions are performed."
        actions={
          <Link href="/manager/packages" className="btn-secondary w-fit">
            Back to packages
          </Link>
        }
      />

      <PackageEditorPreview mode="edit" initial={pkg} />

      <section className="surface-card flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7" aria-labelledby="delete-preview-title">
        <div className="max-w-2xl">
          <h2 id="delete-preview-title" className="font-serif text-2xl text-ink">
            Deletion safeguard preview
          </h2>
          <p className="mt-2 text-sm leading-7 text-ink-muted">
            {pkg.linkedBookingCount} demo booking(s) reference this package. Historical
            booking records must remain intact; delete is blocked or safely handled when
            linked bookings exist.
          </p>
        </div>
        <ConfirmationDialog
          triggerLabel="Review deletion"
          title={`Delete demo package ${pkg.name}?`}
          description={`This demo package has ${pkg.linkedBookingCount} linked booking(s).`}
          confirmLabel="Confirm deletion"
          previewNote="No deletion is performed and no cascade delete is assumed. Backend ownership and booking-history safeguards will be implemented separately."
        />
      </section>
    </div>
  );
}
