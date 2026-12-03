// LifeOS — navigation configuration (public links only).
// The footer must never link to authenticated pages (/dashboard, /billing,
// /profile, …): logged-out visitors are redirected to /login by middleware.

export type NavLink = { href: string; label: string };

export const headerLinks: NavLink[] = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
];

export type FooterGroup = { title: string; links: NavLink[] };

export const footerGroups: FooterGroup[] = [
  {
    title: "Product",
    links: [
      { href: "#features", label: "Features" },
      { href: "#pricing", label: "Pricing" },
      { href: "#faq", label: "FAQ" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms of Service" },
      { href: "/refund-policy", label: "Refund Policy" },
    ],
  },
  {
    title: "Support",
    links: [
      { href: "/contact", label: "Contact" },
      { href: "/security", label: "Security" },
    ],
  },
];

// Every public route (for the sitemap). Authenticated routes are NOT listed.
export const publicRoutes: string[] = [
  "/",
  "/about",
  "/contact",
  "/security",
  "/privacy",
  "/terms",
  "/refund-policy",
  "/features/tasks",
  "/features/finance",
  "/features/documents",
  "/features/goals",
  "/features/career",
  "/features/calendar",
  "/features/reports",
  "/features/ai-assistant",
];

// Routes search engines must not crawl (also enforced by middleware auth).
export const disallowedRoutes: string[] = [
  "/dashboard",
  "/tasks",
  "/finance",
  "/documents",
  "/goals",
  "/career",
  "/calendar",
  "/reports",
  "/notifications",
  "/assistant",
  "/billing",
  "/profile",
  "/admin",
  "/api",
];
