"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { DashboardNavConfig } from "@/lib/dashboard-nav";

type DashboardMobileNavProps = {
  config: DashboardNavConfig;
  open: boolean;
  panelId: string;
  onClose: (returnFocus: boolean) => void;
};

export function DashboardMobileNav({
  config,
  open,
  panelId,
  onClose,
}: DashboardMobileNavProps) {
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    panelRef.current?.querySelector<HTMLElement>("a[href]")?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose(true);
        return;
      }
      if (event.key === "Tab" && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement as HTMLElement | null;
        if (event.shiftKey && active === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div
      id={panelId}
      ref={panelRef}
      className={`border-b border-line bg-[#f7f1e8] lg:hidden ${open ? "block" : "hidden"}`}
    >
      <nav className="container-shell py-4" aria-label={`${config.roleLabel} mobile navigation`}>
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-brand">
          {config.sectionLabel}
        </p>
        <ul className="space-y-1">
          {config.items.map((item) => {
            const active = isActive(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-brand text-white"
                      : "text-ink hover:bg-brand-soft hover:text-brand"
                  }`}
                  onClick={() => onClose(false)}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mt-4 border-t border-line pt-3">
          <Link
            href="/"
            className="text-sm font-semibold text-brand hover:underline"
            onClick={() => onClose(false)}
          >
            Back to public site
          </Link>
        </div>
      </nav>
    </div>
  );
}
