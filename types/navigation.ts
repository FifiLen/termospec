import type { ProductFamily } from "./products";

export interface NavigationMedia {
  src: string;
  alt: string;
}

export interface NavigationSpec {
  label: string;
  value: string;
}

export interface ProductNavigationEntry {
  id: string;
  label: string;
  targetSlug?: string;
  kind?: "model" | "series" | "description";
  source?: "catalogue" | "product";
  isDraft?: boolean;
  details?: ProductFamily;
}

export interface ProductNavigationGroup {
  number?: string;
  label: string;
  slug: string;
  entries: ProductNavigationEntry[];
  note?: string;
  description?: string[];
  specs?: NavigationSpec[];
  render?: NavigationMedia | null;
}

export interface ProductNavigationCategory {
  number: string;
  label: string;
  slug: string;
  entries: ProductNavigationEntry[];
  groups: ProductNavigationGroup[];
  note?: string;
  description?: string[];
  specs?: NavigationSpec[];
  render?: NavigationMedia | null;
}

export interface ServiceNavigationItem {
  // File name of the service, the same in every language.
  key: string;
  label: string;
  slug: string;
  href: string;
}
