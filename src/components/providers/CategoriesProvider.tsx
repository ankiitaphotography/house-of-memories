"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from "react";
import { usePackageOfferings } from "@/components/providers/PackageOfferingsProvider";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { packageEvents as eventSeed } from "@/data/packages";
import { categoryMatches } from "@/lib/categoryMatch";
import { displayCoverUrl } from "@/lib/coverUrl";
import type { PackageEvent, PortfolioCategory } from "@/types";

function resolveCover(inputCover: string | undefined, currentCover?: string) {
  const cleaned = displayCoverUrl((inputCover ?? "").trim());
  if (cleaned) return cleaned;
  return displayCoverUrl(currentCover);
}

export type GlobalCategory = PackageEvent;

export interface CategoryInput {
  name: string;
  slug: string;
  icon: string;
  headline: string;
  description: string;
  display_order: number;
  active: boolean;
  cover?: string;
}

interface CategoriesContextValue {
  categories: GlobalCategory[];
  names: string[];
  ready: boolean;
  refresh: () => Promise<void>;
  addCategory: (input: CategoryInput) => GlobalCategory;
  updateCategory: (id: number, input: CategoryInput) => { previousName: string; nextName: string } | null;
  setCategoryActive: (id: number, active: boolean) => void;
  deleteCategory: (id: number) => { name: string; slug: string } | null;
  reorderCategories: (orderedIds: number[]) => void;
  findPortfolioCategory: (category: Pick<GlobalCategory, "name" | "slug">) => PortfolioCategory | undefined;
}

const CategoriesContext = createContext<CategoriesContextValue | undefined>(undefined);

function toPortfolioPatch(input: CategoryInput, cover: string) {
  return {
    name: input.name,
    slug: input.slug,
    description: input.description,
    display_order: input.display_order,
    cover,
  };
}

export function CategoriesProvider({ children }: { children: React.ReactNode }) {
  const {
    events,
    ready: packagesReady,
    refresh: refreshPackages,
    addEvent,
    updateEvent,
    deleteEvent,
    mergeEvents,
    reorderEvents,
    tiersReady,
  } = usePackageOfferings();
  const {
    categories: portfolioCategories,
    ready: portfolioReady,
    refresh: refreshPortfolio,
    addCategory: addPortfolioCategory,
    updateCategory: updatePortfolioCategory,
    reorderCategoryDisplayOrders,
    deleteCategory: deletePortfolioCategory,
    deleteEntriesByCategoryId,
    renameCategoryLabel,
    entries: portfolioEntries,
    updateEntry: updatePortfolioEntry,
  } = usePortfolio();

  const refresh = useCallback(async () => {
    await Promise.all([refreshPackages(), refreshPortfolio()]);
  }, [refreshPackages, refreshPortfolio]);

  const findPortfolioCategory = useCallback(
    (category: Pick<GlobalCategory, "name" | "slug">) =>
      portfolioCategories.find((row) => categoryMatches(row, category)),
    [portfolioCategories],
  );

  const syncedRef = useRef(false);
  useEffect(() => {
    if (syncedRef.current || !packagesReady || !portfolioReady || !tiersReady) return;
    syncedRef.current = true;

    const mergedEventIds = new Set<number>();
    for (const event of events) {
      if (mergedEventIds.has(event.id)) continue;
      const duplicateEvents = events.filter(
        (row) => row.id !== event.id && categoryMatches(row, event),
      );
      if (duplicateEvents.length === 0) continue;

      const group = [event, ...duplicateEvents];
      const seed = eventSeed.find((row) => group.some((item) => categoryMatches(row, item)));
      const keeper =
        (seed ? group.find((item) => item.slug === seed.slug) : undefined) ??
        group.slice().sort((a, b) => a.display_order - b.display_order || a.id - b.id)[0];

      for (const duplicate of duplicateEvents) {
        mergeEvents(keeper.id, duplicate.id);
        mergedEventIds.add(duplicate.id);
      }
      if (seed && (keeper.name !== seed.name || keeper.slug !== seed.slug)) {
        updateEvent(keeper.id, {
          name: seed.name,
          slug: seed.slug,
        });
      }
    }

    for (const event of events) {
      if (mergedEventIds.has(event.id)) continue;
      const matches = portfolioCategories.filter((row) => categoryMatches(event, row));
      if (matches.length > 1) {
        const keeper = matches.find((row) => row.slug === event.slug) ?? matches[0];
        for (const duplicate of matches) {
          if (duplicate.id === keeper.id) continue;
          for (const entry of portfolioEntries) {
            if (entry.category_id === duplicate.id) {
              updatePortfolioEntry(entry.id, { category_id: keeper.id, category: event.name });
            }
          }
          deletePortfolioCategory(duplicate.id);
        }
        updatePortfolioCategory(keeper.id, {
          name: event.name,
          slug: event.slug,
          description: event.description,
          display_order: event.display_order,
          cover: displayCoverUrl(event.cover) || displayCoverUrl(keeper.cover),
        });
      } else if (matches.length === 1) {
        const keeper = matches[0];
        if (keeper.name !== event.name || keeper.slug !== event.slug) {
          updatePortfolioCategory(keeper.id, {
            name: event.name,
            slug: event.slug,
            description: event.description,
            display_order: event.display_order,
            cover: displayCoverUrl(event.cover) || displayCoverUrl(keeper.cover),
          });
        }
      }

      const hasTwin = portfolioCategories.some((row) => categoryMatches(event, row));
      if (!hasTwin) {
        addPortfolioCategory((id) => ({
          id,
          name: event.name,
          slug: event.slug,
          cover: displayCoverUrl(event.cover),
          description: event.description,
          display_order: event.display_order,
        }));
      }
    }

    for (const entry of portfolioEntries) {
      const event = events.find((row) =>
        categoryMatches(row, {
          name: entry.category,
          slug: entry.category.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        }),
      );
      if (!event) continue;
      const portfolioCat = portfolioCategories.find((row) => categoryMatches(row, event));
      if (!portfolioCat) continue;
      if (entry.category_id !== portfolioCat.id || entry.category !== event.name) {
        updatePortfolioEntry(entry.id, { category_id: portfolioCat.id, category: event.name });
      }
    }

    for (const portfolio of portfolioCategories) {
      const matched = events.some((event) => categoryMatches(event, portfolio));
      if (!matched) {
        addEvent((id) => ({
          id,
          name: portfolio.name,
          slug: portfolio.slug,
          icon: "Camera",
          headline: `${portfolio.name} Photography`,
          description: portfolio.description,
          cover: displayCoverUrl(portfolio.cover),
          display_order: portfolio.display_order,
          active: false,
        }));
      }
    }
  }, [
    addEvent,
    addPortfolioCategory,
    deletePortfolioCategory,
    events,
    mergeEvents,
    packagesReady,
    portfolioCategories,
    portfolioEntries,
    portfolioReady,
    tiersReady,
    updateEvent,
    updatePortfolioCategory,
    updatePortfolioEntry,
  ]);

  const addCategory = useCallback(
    (input: CategoryInput) => {
      const cover = resolveCover(input.cover);
      let created: GlobalCategory | null = null;
      addEvent((id) => {
        created = {
          id,
          name: input.name,
          slug: input.slug,
          icon: input.icon,
          headline: input.headline,
          description: input.description,
          cover,
          display_order: input.display_order,
          active: input.active,
        };
        return created;
      });
      addPortfolioCategory((id) => ({
        id,
        ...toPortfolioPatch(input, cover),
      }));
      return created!;
    },
    [addEvent, addPortfolioCategory],
  );

  const updateCategory = useCallback(
    (id: number, input: CategoryInput) => {
      const current = events.find((row) => row.id === id);
      if (!current) return null;
      const cover = resolveCover(input.cover, current.cover);
      updateEvent(id, {
        name: input.name,
        slug: input.slug,
        icon: input.icon,
        headline: input.headline,
        description: input.description,
        display_order: input.display_order,
        active: input.active,
        cover,
      });
      const portfolioMatch = findPortfolioCategory(current);
      if (portfolioMatch) {
        updatePortfolioCategory(portfolioMatch.id, toPortfolioPatch(input, cover));
        if (portfolioMatch.name !== input.name) {
          renameCategoryLabel(portfolioMatch.id, input.name);
        }
      } else {
        addPortfolioCategory((nextId) => ({
          id: nextId,
          ...toPortfolioPatch(input, cover),
        }));
      }
      return { previousName: current.name, nextName: input.name };
    },
    [
      addPortfolioCategory,
      events,
      findPortfolioCategory,
      renameCategoryLabel,
      updateEvent,
      updatePortfolioCategory,
    ],
  );

  const setCategoryActive = useCallback(
    (id: number, active: boolean) => {
      const current = events.find((row) => row.id === id);
      if (!current || current.active === active) return;
      updateCategory(id, {
        name: current.name,
        slug: current.slug,
        icon: current.icon,
        headline: current.headline,
        description: current.description,
        display_order: current.display_order,
        active,
        cover: current.cover,
      });
    },
    [events, updateCategory],
  );

  const reorderCategories = useCallback(
    (orderedIds: number[]) => {
      reorderEvents(orderedIds);
      const portfolioOrders: Record<number, number> = {};
      orderedIds.forEach((eventId, index) => {
        const event = events.find((row) => row.id === eventId);
        if (!event) return;
        const portfolio = findPortfolioCategory(event);
        if (portfolio) portfolioOrders[portfolio.id] = index + 1;
      });
      if (Object.keys(portfolioOrders).length) {
        reorderCategoryDisplayOrders(portfolioOrders);
      }
    },
    [events, findPortfolioCategory, reorderCategoryDisplayOrders, reorderEvents],
  );

  const deleteCategory = useCallback(
    (id: number) => {
      const current = events.find((row) => row.id === id);
      if (!current) return null;
      deleteEvent(id);
      const portfolioMatch = findPortfolioCategory(current);
      if (portfolioMatch) {
        deleteEntriesByCategoryId(portfolioMatch.id);
        deletePortfolioCategory(portfolioMatch.id);
      }
      return { name: current.name, slug: current.slug };
    },
    [deleteEntriesByCategoryId, deleteEvent, deletePortfolioCategory, events, findPortfolioCategory],
  );

  const names = useMemo(
    () =>
      events
        .slice()
        .sort((a, b) => a.display_order - b.display_order)
        .map((row) => row.name),
    [events],
  );

  const value = useMemo(
    () => ({
      categories: events,
      names,
      ready: packagesReady && portfolioReady,
      refresh,
      addCategory,
      updateCategory,
      setCategoryActive,
      deleteCategory,
      reorderCategories,
      findPortfolioCategory,
    }),
    [
      addCategory,
      deleteCategory,
      events,
      findPortfolioCategory,
      reorderCategories,
      names,
      packagesReady,
      portfolioReady,
      refresh,
      setCategoryActive,
      updateCategory,
    ],
  );

  return <CategoriesContext.Provider value={value}>{children}</CategoriesContext.Provider>;
}

export function useCategories() {
  const ctx = useContext(CategoriesContext);
  if (!ctx) throw new Error("useCategories must be used within CategoriesProvider");
  return ctx;
}
