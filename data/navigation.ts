import type { ServiceNavigationItem } from "~~/types/navigation";

export const toServiceNavigation = (
  services: Array<{ key: string; label: string; slug: string }>,
  servicesPath: string,
): ServiceNavigationItem[] => services.map(({ key, label, slug }) => ({
  key,
  label,
  slug,
  href: `${servicesPath}#${slug}`,
}));
