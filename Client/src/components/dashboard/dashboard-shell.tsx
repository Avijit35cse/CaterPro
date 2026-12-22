"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useCallback, useEffect, useId, useRef, useState } from "react";
import { getDashboardBreadcrumbs, type DashboardRole, DASHBOARD_NAV } from "@/lib/dashboard-nav";
import { DashboardBreadcrumbs } from "./dashboard-breadcrumbs";
import { DashboardHeader } from "./dashboard-header";
import { DashboardMobileNav } from "./dashboard-mobile-nav";
import { DashboardSidebar } from "./dashboard-sidebar";

type DashboardShellProps = {
  role: DashboardRole;
  children: ReactNode;
};

export function DashboardShell({ role, children }: DashboardShellProps) {
  const config = DASHBOARD_NAV[role];
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);
  const [restoreFocus, setRestoreFocus] = useState(false);
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);

  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setRestoreFocus(false);
    if (open) setOpen(false);
  }

  useEffect(() => {
    if (!open && restoreFocus) buttonRef.current?.focus();
  }, [open, restoreFocus]);

  const handleMobileClose = useCallback((returnFocus: boolean) => {
    setRestoreFocus(returnFocus);
    setOpen(false);
  }, []);

  const handleToggle = useCallback(() => {
    setRestoreFocus(false);
    setOpen((value) => !value);
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader
        config={config}
        open={open}
        panelId={panelId}
        buttonRef={buttonRef}
        onToggle={handleToggle}
      />
      <DashboardMobileNav
        config={config}
        open={open}
        panelId={panelId}
        onClose={handleMobileClose}
      />
      <div className="flex flex-1">
        <DashboardSidebar config={config} />
        <main id="main-content" className="min-w-0 flex-1">
          <div className="container-shell space-y-8 py-8 sm:py-10">
            <DashboardBreadcrumbs
              items={getDashboardBreadcrumbs(config, pathname)}
            />
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
