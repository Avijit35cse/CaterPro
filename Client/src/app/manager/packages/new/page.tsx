import type { Metadata } from "next";
import { DashboardDemoNotice } from "@/components/dashboard/dashboard-demo-notice";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { PackageEditorPreview } from "@/components/dashboard/package-editor-preview";

export const metadata: Metadata = {
  title: "New Package",
  description: "Manager package creation layout preview.",
};

export default function ManagerNewPackagePage() {
  return (
    <div className="space-y-8">
      <DashboardDemoNotice role="manager" />
      <DashboardPageHeader
        eyebrow="Package creation"
        title="Create a fixed-price catering package."
        description="Preview of package fields and the embedded menu item editor. No package is created or stored."
      />
      <PackageEditorPreview mode="new" />
    </div>
  );
}
