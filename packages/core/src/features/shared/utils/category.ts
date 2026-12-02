export const DEFAULT_CATEGORIES = ["food", "supermarket", "gas"] as const;
export const OTHER_CATEGORY = "other";
export const MISC_CATEGORY = "misc";

const BUILT_IN_CATEGORIES: readonly string[] = [
  ...DEFAULT_CATEGORIES,
  OTHER_CATEGORY,
  MISC_CATEGORY,
];

export function toCategoryId(category: string): string {
  const id = category.trim().toLowerCase();
  return BUILT_IN_CATEGORIES.includes(id) ? id : category;
}
