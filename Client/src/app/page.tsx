import Image from "next/image";
import Link from "next/link";
import { PackageCard } from "@/components/packages/package-card";
import { ArrowRightIcon, CheckIcon } from "@/components/ui/icons";
import { DEMO_FEATURED_PACKAGES } from "@/lib/site-data";

const HOW_IT_WORKS = [
  {
    title: "Explore packages",
    description:
      "Browse fixed-price catering packages with clear per-person pricing and minimum guest details.",
  },
  {
    title: "Request a booking",
    description:
      "Choose the package that fits your event and submit the details needed for the catering team to review.",
  },
  {
    title: "Track service progress",
    description:
      "Follow booking and event progress updates from request to completion in one place.",
  },
];

const BENEFITS = [
  "Fixed price per person, shown upfront",
  "Menu details included with each package",
  "Role-based access for customers, managers, and admins",
  "Booking and event progress tracked separately",
];

export default function Home() {
  return (
    <main id="main-content">
      <section className="border-b border-line bg-[linear-gradient(180deg,#f8f3ea_0%,#fbf7f1_100%)]">
        <div className="container-shell grid gap-10 py-14 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-12 lg:py-20">
          <div>
            <p className="section-kicker">Catering, organized</p>
            <h1 className="mt-5 max-w-3xl font-serif text-[clamp(2.2rem,6vw,4.25rem)] leading-[1.06] tracking-[-0.03em] text-ink text-balance">
              The right catering package for every occasion.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-ink-muted sm:text-lg">
              CaterPro helps customers compare fixed-price catering packages,
              while giving catering managers and admins the tools to manage
              bookings, service progress, and operations with clarity.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/packages" className="btn-primary">
                Browse packages
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link href="/register" className="btn-secondary">
                Create an account
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-ink-muted">
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                Fixed-price packages
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                Clear booking workflow
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                Built for real events
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="surface-card overflow-hidden p-3 sm:p-4">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[0.8rem] bg-paper-strong sm:aspect-[5/4]">
                <Image
                  src="https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1400&q=80"
                  alt="Catered dishes arranged on a table for a gathering"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1f2a24]/35 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 rounded-2xl border border-white/40 bg-paper/92 p-4 shadow-lg backdrop-blur sm:max-w-xs">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand">
                    Marketplace at a glance
                  </p>
                  <ul className="mt-3 space-y-2 text-sm text-ink">
                    {BENEFITS.slice(0, 3).map((benefit) => (
                      <li key={benefit} className="flex items-start gap-2">
                        <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-paper" aria-labelledby="how-it-works-title">
        <div className="container-shell py-14 sm:py-18">
          <div className="max-w-2xl">
            <p className="section-kicker">How it works</p>
            <h2 id="how-it-works-title" className="section-title mt-4">
              From package discovery to completed service.
            </h2>
            <p className="section-lead mt-4">
              CaterPro keeps the process straightforward: compare packages,
              place a request, and follow progress with clear status updates.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {HOW_IT_WORKS.map((step, index) => (
              <article key={step.title} className="surface-card p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand">
                  {index + 1}
                </div>
                <h3 className="mt-5 font-serif text-2xl tracking-[-0.01em] text-ink">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-ink-muted">
                  {step.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="featured-packages"
        className="border-b border-line bg-paper-strong/60"
        aria-labelledby="featured-title"
      >
        <div className="container-shell py-14 sm:py-18">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="section-kicker">Featured packages</p>
              <h2 id="featured-title" className="section-title mt-4">
                Packages designed for memorable events.
              </h2>
              <p className="section-lead mt-4">
                Explore sample package layouts below. Live package listings will
                appear here when the service is connected.
              </p>
            </div>
            <div className="demo-badge w-fit">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              Demo preview data
            </div>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {DEMO_FEATURED_PACKAGES.slice(0, 3).map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-ink-muted">
              Prices shown are sample BDT values for visual preview only and are not
              live package offers.
            </p>
            <Link href="/packages" className="btn-secondary w-fit">
              View all demo packages
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section id="about" className="border-b border-line bg-paper" aria-labelledby="about-title">
        <div className="container-shell grid gap-10 py-14 sm:py-18 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          <div>
            <p className="section-kicker">About CaterPro</p>
            <h2 id="about-title" className="section-title mt-4">
              Built for trust between customers and catering teams.
            </h2>
            <p className="section-lead mt-4">
              CaterPro is a catering marketplace where customers can discover
              packages and catering businesses can manage their offerings and
              bookings through role-based tools.
            </p>
            <Link href="/about" className="btn-secondary mt-6 w-fit">
              Learn more about CaterPro
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="surface-card p-6">
              <h3 className="text-base font-bold text-ink">For customers</h3>
              <p className="mt-3 text-sm leading-7 text-ink-muted">
                Find packages with visible pricing, submit booking requests, and
                keep track of event progress from one account.
              </p>
            </div>
            <div className="surface-card p-6">
              <h3 className="text-base font-bold text-ink">For catering managers</h3>
              <p className="mt-3 text-sm leading-7 text-ink-muted">
                Present services clearly, review booking requests, and manage
                event delivery with structured status updates.
              </p>
            </div>
            <div className="surface-card p-6 sm:col-span-2">
              <h3 className="text-base font-bold text-ink">Clear by design</h3>
              <p className="mt-3 text-sm leading-7 text-ink-muted">
                CaterPro is designed around fixed-price packages, transparent
                booking details, and separate booking and event progress states
                so everyone knows what happens next.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-[#efe7da]" aria-labelledby="partner-title">
        <div className="container-shell py-14 sm:py-18">
          <div className="grid gap-8 rounded-[1.5rem] border border-[#d8cabb] bg-paper/70 p-7 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="max-w-2xl">
              <p className="section-kicker">For catering partners</p>
              <h2 id="partner-title" className="section-title mt-4">
                Bring your catering service to a clearer marketplace.
              </h2>
              <p className="section-lead mt-4">
                Create an account to get started. Catering manager access is
                reviewed through an admin-controlled approval process.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Link href="/register" className="btn-primary">
                Get started
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link href="/contact" className="btn-secondary">
                Contact CaterPro
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
