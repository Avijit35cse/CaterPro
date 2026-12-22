export type DashboardRole = "customer" | "manager" | "admin";

export type DashboardNavItem = {
  label: string;
  href: string;
};

export type DashboardNavConfig = {
  role: DashboardRole;
  roleLabel: string;
  homeHref: string;
  homeLabel: string;
  sectionLabel: string;
  items: DashboardNavItem[];
};

export const DASHBOARD_NAV: Record<DashboardRole, DashboardNavConfig> = {
  customer: {
    role: "customer",
    roleLabel: "Customer",
    homeHref: "/customer/dashboard",
    homeLabel: "Customer dashboard",
    sectionLabel: "Customer workspace",
    items: [
      { label: "Overview", href: "/customer/dashboard" },
      { label: "My bookings", href: "/customer/bookings" },
      { label: "My reviews", href: "/customer/reviews" },
      { label: "Notifications", href: "/customer/notifications" },
      { label: "My profile", href: "/customer/profile" },
    ],
  },
  manager: {
    role: "manager",
    roleLabel: "Catering Manager",
    homeHref: "/manager/dashboard",
    homeLabel: "Manager dashboard",
    sectionLabel: "Catering manager workspace",
    items: [
      { label: "Overview", href: "/manager/dashboard" },
      { label: "My packages", href: "/manager/packages" },
      { label: "Bookings", href: "/manager/bookings" },
      { label: "Notifications", href: "/manager/notifications" },
      { label: "Business profile", href: "/manager/profile" },
    ],
  },
  admin: {
    role: "admin",
    roleLabel: "Admin",
    homeHref: "/admin/dashboard",
    homeLabel: "Admin dashboard",
    sectionLabel: "Platform administration",
    items: [
      { label: "Overview", href: "/admin/dashboard" },
      { label: "Users", href: "/admin/users" },
      { label: "Manager requests", href: "/admin/manager-requests" },
      { label: "Categories", href: "/admin/categories" },
      { label: "Packages", href: "/admin/packages" },
      { label: "Bookings", href: "/admin/bookings" },
    ],
  },
};

export function getDashboardBreadcrumbs(
  config: DashboardNavConfig,
  pathname: string,
): { label: string; href?: string }[] {
  const crumbs: { label: string; href?: string }[] = [
    { label: "Home", href: "/" },
    { label: config.homeLabel, href: config.homeHref },
  ];

  const matched = [...config.items]
    .sort((a, b) => b.href.length - a.href.length)
    .find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));

  if (matched && matched.href !== config.homeHref) {
    crumbs.push({ label: matched.label, href: matched.href });
  }

  if (matched && pathname !== matched.href) {
    const suffix = pathname.slice(matched.href.length).replace(/^\//, "");
    if (suffix) {
      const isEdit = suffix.endsWith("/edit");
      const isNew = suffix === "new";
      crumbs.push({
        label: isEdit ? "Edit package" : isNew ? "New package" : "Details",
      });
    }
  }

  return crumbs;
}
