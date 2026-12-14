export type NavLink = {
  label: string;
  href: string;
};

/** Public site navigation, shared by the desktop bar and the mobile sheet. */
export const NAV_LINKS: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Browse Tuitions", href: "/tuitions" },
  { label: "Pricing", href: "/pricing" },
  { label: "How It Works", href: "/#how-it-works" },
];

/** Active state for a link, ignoring in-page anchors. */
export function isNavLinkActive(href: string, pathname: string): boolean {
  const [path] = href.split("#");

  if (href.includes("#")) return false;
  if (path === "/") return pathname === "/";

  return pathname === path || pathname.startsWith(`${path}/`);
}
