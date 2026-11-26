"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { portfolioCategories as categorySeed, portfolioEntries as entrySeed } from "@/data/portfolio";
import type { PortfolioCategory, PortfolioEntry, PortfolioPhoto, PortfolioSection } from "@/types";

interface PortfolioContextValue {
  categories: PortfolioCategory[];
  entries: PortfolioEntry[];
  addEntry: (factory: (id: number) => PortfolioEntry) => void;
  updateEntry: (id: number, patch: Partial<PortfolioEntry>) => void;
  deleteEntry: (id: number) => void;
  updateSection: (entryId: number, sectionId: number, patch: Partial<PortfolioSection>) => void;
  setSectionPhotos: (entryId: number, sectionId: number, photos: PortfolioPhoto[]) => void;
  addCategory: (factory: (id: number) => PortfolioCategory) => void;
  updateCategory: (id: number, patch: Partial<PortfolioCategory>) => void;
  deleteCategory: (id: number) => void;
}

const PortfolioContext = createContext<PortfolioContextValue | undefined>(undefined);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [categories, setCategories] = useState<PortfolioCategory[]>(() => categorySeed);
  const [entries, setEntries] = useState<PortfolioEntry[]>(() => entrySeed);

  const addEntry = useCallback((factory: (id: number) => PortfolioEntry) => {
    setEntries((prev) => {
      const id = Math.max(0, ...prev.map((row) => row.id)) + 1;
      return [factory(id), ...prev];
    });
  }, []);

  const updateEntry = useCallback((id: number, patch: Partial<PortfolioEntry>) => {
    setEntries((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }, []);

  const deleteEntry = useCallback((id: number) => {
    setEntries((prev) => prev.filter((row) => row.id !== id));
  }, []);

  const updateSection = useCallback((entryId: number, sectionId: number, patch: Partial<PortfolioSection>) => {
    setEntries((prev) =>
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
  }, []);

  const setSectionPhotos = useCallback((entryId: number, sectionId: number, photos: PortfolioPhoto[]) => {
    setEntries((prev) =>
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
  }, []);

  const addCategory = useCallback((factory: (id: number) => PortfolioCategory) => {
    setCategories((prev) => {
      const id = Math.max(0, ...prev.map((row) => row.id)) + 1;
      return [...prev, factory(id)].sort((a, b) => a.display_order - b.display_order);
    });
  }, []);

  const updateCategory = useCallback((id: number, patch: Partial<PortfolioCategory>) => {
    setCategories((prev) =>
      prev
        .map((row) => (row.id === id ? { ...row, ...patch } : row))
        .sort((a, b) => a.display_order - b.display_order),
    );
  }, []);

  const deleteCategory = useCallback((id: number) => {
    setCategories((prev) => prev.filter((row) => row.id !== id));
  }, []);

  const value = useMemo(
    () => ({
      categories,
      entries,
      addEntry,
      updateEntry,
      deleteEntry,
      updateSection,
      setSectionPhotos,
      addCategory,
      updateCategory,
      deleteCategory,
    }),
    [
      categories,
      entries,
      addEntry,
      updateEntry,
      deleteEntry,
      updateSection,
      setSectionPhotos,
      addCategory,
      updateCategory,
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
