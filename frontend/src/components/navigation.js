export const primaryNavItems = [
  { path: "/", label: "Dashboard", icon: "LayoutDashboard" },
  { path: "/subscriptions", label: "Subscriptions", icon: "CreditCard" },
  { path: "/analytics", label: "Analytics", icon: "BarChart3" },
  { path: "/reports", label: "Reports", icon: "FileText" },
  { path: "/settings", label: "Profile", icon: "Settings" },
];

export const mobileNavItems = [
  { path: "/", label: "Dashboard", icon: "LayoutDashboard" },
  { path: "/subscriptions", label: "Subs", icon: "CreditCard" },
  { path: "/analytics", label: "Insights", icon: "BarChart3" },
  { path: "/reports", label: "Exports", icon: "FileText" },
  { path: "/settings", label: "Profile", icon: "UserRound" },
];

export const getPageTitle = (pathname) => {
  const item = primaryNavItems.find((navItem) => navItem.path === pathname);
  return item?.label || "Dashboard";
};
