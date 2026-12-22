import type { Metadata } from "next";
import { PackageCard } from "@/components/packages/package-card";
import { PackageFilterPreview } from "@/components/packages/package-filter-preview";
import { DemoNotice } from "@/components/ui/demo-notice";
import { PageHeader } from "@/components/ui/page-header";
import { DEMO_FEATURED_PACKAGES } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Catering Packages",
  description: "Browse catering packages on CaterPro.",
};

export default function PackagesPage() {
  return (
    <main id="main-content">
      <PageHeader
        kicker="Catering services"
        title="Explore catering packages."
        lead="Compare fixed-price packages by per-person price, minimum guest requirement, and category. Live listings will appear when the package API is connected."
        badge={
          <div className="demo-badge w-fit">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            Demo preview data
          </div>
        }
      />

      <section className="container-shell space-y-8 py-12 sm:py-16">
        <DemoNotice>
          The {DEMO_FEATURED_PACKAGES.length} packages below are temporary sample
          layouts for visual preview only. They are not live CaterPro offers,
          availability, ratings, or prices. Package visibility and availability
          rules are not yet confirmed or applied.
        </DemoNotice>

        <PackageFilterPreview />

        <div>
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-serif text-2xl text-ink">All demo packages</h2>
              <p className="mt-1 text-sm text-ink-muted">
                Showing {DEMO_FEATURED_PACKAGES.length} demo packages.
              </p>
            </div>
            <p className="text-xs text-ink-muted">
              No live package results are loaded.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {DEMO_FEATURED_PACKAGES.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
