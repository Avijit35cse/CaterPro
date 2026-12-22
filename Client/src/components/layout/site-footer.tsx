import Link from "next/link";
import { PUBLIC_NAV_ITEMS } from "@/lib/site-data";
import { LocationIcon, MailIcon, PhoneIcon } from "@/components/ui/icons";
import { BrandMark } from "./brand-mark";

const QUICK_LINKS = [
  ...PUBLIC_NAV_ITEMS,
  { label: "Log in", href: "/login" },
  { label: "Register", href: "/register" },
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-[#f1e9dd]">
      <div className="container-shell py-14 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.7fr_0.9fr_1.1fr] lg:gap-8">
          <div>
            <BrandMark />
            <p className="mt-5 max-w-sm text-sm leading-7 text-ink-muted">
              CaterPro brings catering packages, booking details, and event
              planning into one clear marketplace experience.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <span className="inline-flex rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-ink-muted">
                Social links: coming soon
              </span>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-ink">
              Quick links
            </h2>
            <ul className="mt-4 space-y-3">
              {QUICK_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-sm text-ink-muted transition-colors hover:text-brand"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-ink">
              Contact
            </h2>
            <ul className="mt-4 space-y-4 text-sm text-ink-muted">
              <li className="flex gap-3">
                <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span>
                  <span className="block font-medium text-ink">Email</span>
                  <span className="text-ink-muted">Contact details will be published here.</span>
                </span>
              </li>
              <li className="flex gap-3">
                <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span>
                  <span className="block font-medium text-ink">Phone</span>
                  <span className="text-ink-muted">Phone number will be published here.</span>
                </span>
              </li>
              <li className="flex gap-3">
                <LocationIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span>
                  <span className="block font-medium text-ink">Location</span>
                  <span className="text-ink-muted">Service area details will be published here.</span>
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-ink">
              Newsletter
            </h2>
            <p className="mt-4 text-sm leading-7 text-ink-muted">
              Get product updates when newsletter signup is available.
            </p>
            <div className="mt-4">
              <label htmlFor="footer-email" className="field-label">
                Email address
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id="footer-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="field-input"
                  disabled
                  aria-describedby="newsletter-note"
                />
                <button
                  type="button"
                  className="btn-primary sm:shrink-0"
                  disabled
                >
                  Notify me
                </button>
              </div>
              <p id="newsletter-note" className="mt-3 text-xs leading-6 text-ink-muted">
                Newsletter signup is not active yet. No email is collected.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-line pt-6 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>Copyright {year} CaterPro. All rights reserved.</p>
          <p className="text-xs sm:text-sm">
            Fixed-price catering packages. No negotiation workflow.
          </p>
        </div>
      </div>
    </footer>
  );
}