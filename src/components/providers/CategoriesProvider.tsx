"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from "react";
import { usePackageOfferings } from "@/components/providers/PackageOfferingsProvider";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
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
  } = usePackageOfferings();
  const {
    categories: portfolioCategories,
    ready: portfolioReady,
    refresh: refreshPortfolio,
    addCategory: addPortfolioCategory,
    updateCategory: updatePortfolioCategory,
    deleteCategory: deletePortfolioCategory,
    deleteEntriesByCategoryId,
    renameCategoryLabel,
  } = usePortfolio();

  const refresh = useCallback(async () => {
    await Promise.all([refreshPackages(), refreshPortfolio()]);
  }, [refreshPackages, refreshPortfolio]);

  const findPortfolioCategory = useCallback(
    (category: Pick<GlobalCategory, "name" | "slug">) =>
      portfolioCategories.find(
        (row) => row.slug === category.slug || row.name.toLowerCase() === category.name.toLowerCase(),
      ),
    [portfolioCategories],
  );

  const syncedRef = useRef(false);
  useEffect(() => {
    if (syncedRef.current || !packagesReady || !portfolioReady) return;
    syncedRef.current = true;

    const looselyMatched = (left: { name: string; slug: string }, right: { name: string; slug: string }) =>
      left.slug === right.slug ||
      left.name.toLowerCase() === right.name.toLowerCase() ||
      left.slug.replace(/-/g, "") === right.slug.replace(/-/g, "") ||
      left.name.toLowerCase().replace(/s$/, "") === right.name.toLowerCase().replace(/s$/, "");

    for (const event of events) {
      const hasTwin = portfolioCategories.some((row) => looselyMatched(event, row));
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

    for (const portfolio of portfolioCategories) {
      const matched = events.some((event) => looselyMatched(event, portfolio));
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
  }, [addEvent, addPortfolioCategory, events, packagesReady, portfolioCategories, portfolioReady]);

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
      findPortfolioCategory,
    }),
    [
      addCategory,
      deleteCategory,
      events,
      findPortfolioCategory,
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
