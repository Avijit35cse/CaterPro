import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRightIcon, CheckIcon } from "@/components/ui/icons";
import { DemoNotice } from "@/components/ui/demo-notice";
import { formatBdt } from "@/lib/format";
import { DEMO_FEATURED_PACKAGES, getDemoPackageById } from "@/lib/site-data";

type PackageDetailPageProps = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  return DEMO_FEATURED_PACKAGES.map((pkg) => ({ id: pkg.id }));
}

export async function generateMetadata({
  params,
}: PackageDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const pkg = getDemoPackageById(id);
  return {
    title: pkg ? `${pkg.name} (Demo)` : "Package not found",
    description: pkg ? pkg.shortDescription : "CaterPro package details.",
  };
}

export default async function PackageDetailPage({ params }: PackageDetailPageProps) {
  const { id } = await params;
  const pkg = getDemoPackageById(id);

  if (!pkg) {
    notFound();
  }

  return (
    <main id="main-content">
      <section className="border-b border-line bg-[linear-gradient(180deg,#f8f3ea_0%,#fbf7f1_100%)]">
        <div className="container-shell py-10 sm:py-14">
          <Link
            href="/packages"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
          >
            <ArrowRightIcon className="h-4 w-4 rotate-180" />
            Back to packages
          </Link>

          <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="section-kicker">{pkg.category}</p>
              <h1 className="section-title mt-3">{pkg.name}</h1>
              <p className="section-lead mt-4">{pkg.shortDescription}</p>
            </div>
            <div className="demo-badge w-fit">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              Demo preview content
            </div>
          </div>
        </div>
      </section>

      <section className="container-shell space-y-8 py-12 sm:py-16">
        <DemoNotice>
          This page shows temporary demo package details for layout preview
          only. It is not a live package offer, does not reflect real
          availability, and cannot be booked or paid for.
        </DemoNotice>

        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div className="space-y-6">
            <div className="surface-card overflow-hidden p-3">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[0.8rem] bg-[#e7ddd0]">
                <Image
                  src={pkg.image.src}
                  alt={pkg.image.alt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="surface-card p-6 sm:p-7">
              <h2 className="font-serif text-2xl text-ink">Package overview</h2>
              <p className="mt-3 text-sm leading-8 text-ink-muted">{pkg.description}</p>
            </div>

            <div className="surface-card p-6 sm:p-7">
              <h2 className="font-serif text-2xl text-ink">Demo menu highlights</h2>
              <p className="mt-2 text-sm text-ink-muted">
                Sample layout placeholders. Live menu item names, descriptions,
                categories, and images will come from the package API.
              </p>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {pkg.menuHighlights.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-ink">
                    <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="surface-card p-6 sm:p-7">
              <h2 className="font-serif text-2xl text-ink">Additional package info</h2>
              <p className="mt-2 text-sm text-ink-muted">
                Sample layout placeholders only:
              </p>
              <ul className="mt-4 space-y-2 text-sm text-ink">
                {pkg.includes.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24">
            <div className="surface-card p-6 sm:p-7">
              <h2 className="font-serif text-2xl text-ink">Pricing summary</h2>
              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
                  <dt className="text-ink-muted">Category</dt>
                  <dd className="font-semibold text-ink">{pkg.category}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
                  <dt className="text-ink-muted">Price per person</dt>
                  <dd className="font-semibold text-ink">
                    {formatBdt(pkg.pricePerPerson)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-ink-muted">Minimum guests</dt>
                  <dd className="font-semibold text-ink">
                    {pkg.minimumGuestCount} guests
                  </dd>
                </div>
              </dl>

              <p className="field-hint mt-5">
                Sample BDT values for visual preview only. Total booking amounts
                are calculated by the backend from the booking-time price
                snapshot once booking is connected.
              </p>

              <button type="button" className="btn-primary mt-6 w-full" disabled>
                Booking not available in demo
              </button>
              <p className="field-hint mt-3">
                No booking, payment, or price negotiation flow is active in this
                preview.
              </p>
            </div>

            <div className="surface-card p-6">
              <h2 className="text-base font-bold text-ink">Catering business</h2>
              <p className="mt-3 text-sm leading-7 text-ink-muted">
                Catering manager and business information will appear here when
                live package data is connected. No business details are shown in
                this demo preview.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
