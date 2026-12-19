export type CategoryLike = { name: string; slug: string };

function normalizeName(value: string) {
  return value.trim().toLowerCase().replace(/s$/, "");
}

/** True when two category labels mean the same event type (Wedding vs Weddings, etc.). */
export function categoryMatches(left: CategoryLike, right: CategoryLike) {
  if (left.slug === right.slug) return true;
  if (left.name.toLowerCase() === right.name.toLowerCase()) return true;
  if (left.slug.replace(/-/g, "") === right.slug.replace(/-/g, "")) return true;
  return normalizeName(left.name) === normalizeName(right.name);
}

export function findCategoryMatch<T extends CategoryLike>(list: T[], target: CategoryLike) {
  return list.find((item) => categoryMatches(item, target));
}