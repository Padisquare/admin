const dashboardRouteTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/users": "Users",
  "/products": "Products",
  "/orders": "Orders",
  "/disputes": "Disputes",
  "/boosts": "Boosts",
  "/ad-funding": "Ad funding",
  "/distribution": "Distribution",
  "/product-request": "Product Requests",
  "/reports": "Reports",
  "/settings": "Settings",
};

export function getDashboardTitle(pathname: string): string {
  const matchedRoute = Object.keys(dashboardRouteTitles).find((route) =>
    pathname.startsWith(route),
  );
  return matchedRoute ? dashboardRouteTitles[matchedRoute] : "Dashboard";
}
