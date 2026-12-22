"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { DashboardNavConfig } from "@/lib/dashboard-nav";

type DashboardSidebarProps = {
  config: DashboardNavConfig;
};

export function DashboardSidebar({ config }: DashboardSidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className="hidden w-64 shrink-0 border-r border-line bg-[#f7f1e8] lg:block">
      <div className="sticky top-[4.75rem] flex flex-col gap-6 px-5 py-7">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand">
            {config.sectionLabel}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Demo role: {config.roleLabel}
          </p>
        </div>

        <nav aria-label={config.sectionLabel}>
          <ul className="space-y-1">
            {config.items.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`block rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-brand text-white"
                        : "text-ink-muted hover:bg-brand-soft hover:text-brand"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-line pt-5">
          <Link
            href="/"
            className="text-sm font-semibold text-brand hover:underline"
          >
            Back to public site
          </Link>
          <p className="mt-3 text-xs leading-6 text-ink-muted">
            UI foundation only. Server-side authentication, session, and
            authorization are not connected.
          </p>
        </div>
      </div>
    </aside>
  );
}
