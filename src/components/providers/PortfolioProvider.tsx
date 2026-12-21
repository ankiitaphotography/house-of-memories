"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { portfolioCategories as categorySeed, portfolioEntries as entrySeed } from "@/data/portfolio";
import { useDbCollection } from "@/hooks/useDbCollection";
import { displayCoverUrl } from "@/lib/coverUrl";
import type { PortfolioCategory, PortfolioEntry, PortfolioPhoto, PortfolioSection } from "@/types";

interface PortfolioContextValue {
  categories: PortfolioCategory[];
  entries: PortfolioEntry[];
  ready: boolean;
  refresh: () => Promise<void>;
  addEntry: (factory: (id: number) => PortfolioEntry) => void;
  updateEntry: (id: number, patch: Partial<PortfolioEntry>) => void;
  deleteEntry: (id: number) => void;
  deleteEntriesByCategoryId: (categoryId: number) => void;
  renameCategoryLabel: (categoryId: number, name: string) => void;
  addSection: (entryId: number, factory: (id: number) => PortfolioSection) => void;
  updateSection: (entryId: number, sectionId: number, patch: Partial<PortfolioSection>) => void;
  deleteSection: (entryId: number, sectionId: number) => void;
  setSectionPhotos: (entryId: number, sectionId: number, photos: PortfolioPhoto[]) => void;
  addCategory: (factory: (id: number) => PortfolioCategory) => void;
  updateCategory: (id: number, patch: Partial<PortfolioCategory>) => void;
  reorderCategoryDisplayOrders: (displayOrderById: Record<number, number>) => void;
  deleteCategory: (id: number) => void;
}

const PortfolioContext = createContext<PortfolioContextValue | undefined>(undefined);

function sanitizeCategory(category: PortfolioCategory): PortfolioCategory {
  return { ...category, cover: displayCoverUrl(category.cover) };
}

function sanitizeEntry(entry: PortfolioEntry): PortfolioEntry {
  return {
    ...entry,
    cover: displayCoverUrl(entry.cover),
    sections: entry.sections.map((section) => ({
      ...section,
      cover: displayCoverUrl(section.cover),
    })),
  };
}

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const {
    rows: categoryRows,
    ready: categoriesReady,
    refresh: refreshCategories,
    replaceRows: replaceCategories,
  } = useDbCollection("portfolio_categories", categorySeed);
  const {
    rows: entryRows,
    ready: entriesReady,
    refresh: refreshEntries,
    addRow: addEntry,
    updateRow: updateEntry,
    deleteRow: deleteEntry,
    replaceRows: replaceEntries,
  } = useDbCollection("portfolio_entries", entrySeed);

  const categories = useMemo(() => categoryRows.map(sanitizeCategory), [categoryRows]);
  const entries = useMemo(() => entryRows.map(sanitizeEntry), [entryRows]);

  const refresh = useCallback(async () => {
    await Promise.all([refreshCategories(), refreshEntries()]);
  }, [refreshCategories, refreshEntries]);

  const addCategory = useCallback(
    (factory: (id: number) => PortfolioCategory) => {
      replaceCategories((prev) => {
        const id = Math.max(0, ...prev.map((row) => row.id)) + 1;
        return [...prev, factory(id)].sort((a, b) => a.display_order - b.display_order);
      });
    },
    [replaceCategories],
  );

  const updateCategory = useCallback(
    (id: number, patch: Partial<PortfolioCategory>) => {
      replaceCategories((prev) =>
        prev
          .map((row) => (row.id === id ? { ...row, ...patch } : row))
          .sort((a, b) => a.display_order - b.display_order),
      );
    },
    [replaceCategories],
  );

  const deleteCategory = useCallback(
    (id: number) => {
      replaceCategories((prev) => prev.filter((row) => row.id !== id));
    },
    [replaceCategories],
  );

  const reorderCategoryDisplayOrders = useCallback(
    (displayOrderById: Record<number, number>) => {
      replaceCategories((prev) =>
        prev
          .map((row) =>
            displayOrderById[row.id] != null ? { ...row, display_order: displayOrderById[row.id] } : row,
          )
          .sort((a, b) => a.display_order - b.display_order),
      );
    },
    [replaceCategories],
  );

  const deleteEntriesByCategoryId = useCallback(
    (categoryId: number) => {
      replaceEntries((prev) => prev.filter((entry) => entry.category_id !== categoryId));
    },
    [replaceEntries],
  );

  const renameCategoryLabel = useCallback(
    (categoryId: number, name: string) => {
      replaceEntries((prev) =>
        prev.map((entry) => (entry.category_id === categoryId ? { ...entry, category: name } : entry)),
      );
    },
    [replaceEntries],
  );

  const addSection = useCallback(
    (entryId: number, factory: (id: number) => PortfolioSection) => {
      replaceEntries((prev) => {
        // Section ids are unique across all entries so photo URLs stay unambiguous.
        const id = Math.max(0, ...prev.flatMap((entry) => entry.sections.map((section) => section.id))) + 1;
        return prev.map((entry) =>
          entry.id === entryId
            ? {
                ...entry,
                sections: [...entry.sections, factory(id)].sort((a, b) => a.display_order - b.display_order),
              }
            : entry,
        );
      });
    },
    [replaceEntries],
  );

  const deleteSection = useCallback(
    (entryId: number, sectionId: number) => {
      replaceEntries((prev) =>
        prev.map((entry) =>
          entry.id === entryId
            ? { ...entry, sections: entry.sections.filter((section) => section.id !== sectionId) }
            : entry,
        ),
      );
    },
    [replaceEntries],
  );

  const updateSection = useCallback(
    (entryId: number, sectionId: number, patch: Partial<PortfolioSection>) => {
      replaceEntries((prev) =>
        prev.map((entry) => {
          if (entry.id !== entryId) return entry;
          return {
            ...entry,
            sections: entry.sections.map((section) =>
              section.id === sectionId ? { ...section, ...patch } : section,
            ),
          };
        }),
      );
    },
    [replaceEntries],
  );

  const setSectionPhotos = useCallback(
    (entryId: number, sectionId: number, photos: PortfolioPhoto[]) => {
      replaceEntries((prev) =>
        prev.map((entry) => {
          if (entry.id !== entryId) return entry;
          return {
            ...entry,
            sections: entry.sections.map((section) =>
              section.id === sectionId ? { ...section, photos } : section,
            ),
          };
        }),
      );
    },
    [replaceEntries],
  );

  const value = useMemo(
    () => ({
      categories,
      entries,
      ready: categoriesReady && entriesReady,
      refresh,
      addEntry,
      updateEntry,
      deleteEntry,
      deleteEntriesByCategoryId,
      renameCategoryLabel,
      addSection,
      updateSection,
      deleteSection,
      setSectionPhotos,
      addCategory,
      updateCategory,
      reorderCategoryDisplayOrders,
      deleteCategory,
    }),
    [
      addSection,
      deleteSection,
      categories,
      entries,
      categoriesReady,
      entriesReady,
      refresh,
      addEntry,
      updateEntry,
      deleteEntry,
      deleteEntriesByCategoryId,
      renameCategoryLabel,
      updateSection,
      setSectionPhotos,
      addCategory,
      updateCategory,
      reorderCategoryDisplayOrders,
      deleteCategory,
    ],
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error("usePortfolio must be used within PortfolioProvider");
  return ctx;
}
