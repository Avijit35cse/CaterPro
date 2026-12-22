import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about the CaterPro catering marketplace.",
};

const PRINCIPLES = [
  {
    title: "Fixed-price packages",
    body: "Packages are built around a clear price per person and a minimum guest requirement. There is no negotiation, quotation, advance payment, or partial payment workflow in MVP.",
  },
  {
    title: "Separate booking and service states",
    body: "A booking request has its own status (Pending, Confirmed, Rejected, Cancelled) while event delivery is tracked separately through preparation, in-progress, and completed states.",
  },
  {
    title: "Payment after completed service",
    body: "Customer payment becomes available only after event progress reaches Completed. Payment amounts are calculated and verified on the backend using the immutable booking-time price snapshot.",
  },
  {
    title: "Role-based access",
    body: "New accounts receive the Customer role by default. Catering Manager access requires an admin-controlled approval process, and Admin actions remain restricted to authorized administrators.",
  },
];

export default function AboutPage() {
  return (
    <main id="main-content">
      <PageHeader
        kicker="About CaterPro"
        title="A clearer marketplace for catering."
        lead="CaterPro is designed to connect customers with catering businesses through structured packages, transparent booking details, and role-based management tools."
      />

      <section className="container-shell space-y-12 py-12 sm:py-16">
        <div className="max-w-3xl">
          <p className="section-kicker">What CaterPro is</p>
          <h2 className="section-title mt-4">Built around the confirmed workflow.</h2>
          <p className="section-lead mt-4">
            The platform brings package discovery, booking requests, event
            progress tracking, and post-service payment into one place for
            customers, catering managers, and administrators. This site is an
            interface preview while backend services are being connected; no
            live bookings or payments are processed here.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {PRINCIPLES.map((principle) => (
            <article key={principle.title} className="surface-card p-6 sm:p-7">
              <h3 className="font-serif text-2xl text-ink">{principle.title}</h3>
              <p className="mt-3 text-sm leading-8 text-ink-muted">
                {principle.body}
              </p>
            </article>
          ))}
        </div>

        <div className="surface-card flex flex-col gap-5 p-7 sm:flex-row sm:items-center sm:justify-between sm:p-9">
          <div className="max-w-2xl">
            <h2 className="font-serif text-2xl text-ink">Explore the package layouts</h2>
            <p className="mt-2 text-sm leading-7 text-ink-muted">
              Preview sample package details and see how pricing, guest minimums,
              and menu information will be presented.
            </p>
          </div>
          <Link href="/packages" className="btn-primary w-fit">
            Browse packages
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
