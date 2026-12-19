import { categoryMatches } from "@/lib/categoryMatch";
import { displayCoverUrl } from "@/lib/coverUrl";
import type { PackageEvent, PortfolioCategory, PortfolioEntry } from "@/types";

export function resolvePublicStoryCategory(
  categorySlug: string,
  globalCategories: PackageEvent[],
  portfolioCategories: PortfolioCategory[],
  findPortfolioCategory: (category: Pick<PackageEvent, "name" | "slug">) => PortfolioCategory | undefined,
): PortfolioCategory | undefined {
  const globalCategory = globalCategories.find((item) => item.slug === categorySlug);
  if (globalCategory) {
    const portfolio = findPortfolioCategory(globalCategory);
    if (portfolio) {
      return {
        ...portfolio,
        name: globalCategory.name,
        slug: globalCategory.slug,
        cover: displayCoverUrl(globalCategory.cover) || displayCoverUrl(portfolio.cover),
      };
    }
  }
  return (
    portfolioCategories.find((item) => item.slug === categorySlug) ??
    portfolioCategories.find((item) =>
      categoryMatches(item, { name: categorySlug, slug: categorySlug }),
    )
  );
}

export function entryBelongsToStoryCategory(entry: PortfolioEntry, category: PortfolioCategory) {
  if (entry.category_id === category.id) return true;
  return categoryMatches(
    { name: entry.category, slug: entry.category.toLowerCase().replace(/[^a-z0-9]+/g, "-") },
    category,
  );
}