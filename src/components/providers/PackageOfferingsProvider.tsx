"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import {
  packageAddons as addonSeed,
  packageCompareRows as compareSeed,
  packageEvents as eventSeed,
  packageSiteMeta as metaSeed,
  packageTiers as tierSeed,
} from "@/data/packages";
import type {
  PackageAddon,
  PackageCompareRow,
  PackageEvent,
  PackageSiteMeta,
  PackageTier,
} from "@/types";

interface PackageOfferingsContextValue {
  events: PackageEvent[];
  tiers: PackageTier[];
  compareRows: PackageCompareRow[];
  addons: PackageAddon[];
  meta: PackageSiteMeta;
  addEvent: (factory: (id: number) => PackageEvent) => void;
  updateEvent: (id: number, patch: Partial<PackageEvent>) => void;
  deleteEvent: (id: number) => void;
  addTier: (factory: (id: number) => PackageTier) => void;
  updateTier: (id: number, patch: Partial<PackageTier>) => void;
  deleteTier: (id: number) => void;
  setCompareRows: (eventId: number, rows: PackageCompareRow[]) => void;
  addAddon: (factory: (id: number) => PackageAddon) => void;
  updateAddon: (id: number, patch: Partial<PackageAddon>) => void;
  deleteAddon: (id: number) => void;
  updateMeta: (patch: Partial<PackageSiteMeta>) => void;
}

const PackageOfferingsContext = createContext<PackageOfferingsContextValue | undefined>(undefined);

export function PackageOfferingsProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<PackageEvent[]>(() => eventSeed);
  const [tiers, setTiers] = useState<PackageTier[]>(() => tierSeed);
  const [compareRows, setCompareRowsState] = useState<PackageCompareRow[]>(() => compareSeed);
  const [addons, setAddons] = useState<PackageAddon[]>(() => addonSeed);
  const [meta, setMeta] = useState<PackageSiteMeta>(() => metaSeed);

  const addEvent = useCallback((factory: (id: number) => PackageEvent) => {
    setEvents((prev) => {
      const id = Math.max(0, ...prev.map((row) => row.id)) + 1;
      return [...prev, factory(id)].sort((a, b) => a.display_order - b.display_order);
    });
  }, []);

  const updateEvent = useCallback((id: number, patch: Partial<PackageEvent>) => {
    setEvents((prev) =>
      prev
        .map((row) => (row.id === id ? { ...row, ...patch } : row))
        .sort((a, b) => a.display_order - b.display_order),
    );
  }, []);

  const deleteEvent = useCallback((id: number) => {
    setEvents((prev) => prev.filter((row) => row.id !== id));
    setTiers((prev) => prev.filter((row) => row.event_id !== id));
    setCompareRowsState((prev) => prev.filter((row) => row.event_id !== id));
  }, []);

  const addTier = useCallback((factory: (id: number) => PackageTier) => {
    setTiers((prev) => {
      const id = Math.max(0, ...prev.map((row) => row.id)) + 1;
      return [...prev, factory(id)];
    });
  }, []);

  const updateTier = useCallback((id: number, patch: Partial<PackageTier>) => {
    setTiers((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }, []);

  const deleteTier = useCallback((id: number) => {
    setTiers((prev) => prev.filter((row) => row.id !== id));
  }, []);

  const setCompareRows = useCallback((eventId: number, rows: PackageCompareRow[]) => {
    setCompareRowsState((prev) => [...prev.filter((row) => row.event_id !== eventId), ...rows]);
  }, []);

  const addAddon = useCallback((factory: (id: number) => PackageAddon) => {
    setAddons((prev) => {
      const id = Math.max(0, ...prev.map((row) => row.id)) + 1;
      return [...prev, factory(id)].sort((a, b) => a.display_order - b.display_order);
    });
  }, []);

  const updateAddon = useCallback((id: number, patch: Partial<PackageAddon>) => {
    setAddons((prev) =>
      prev
        .map((row) => (row.id === id ? { ...row, ...patch } : row))
        .sort((a, b) => a.display_order - b.display_order),
    );
  }, []);

  const deleteAddon = useCallback((id: number) => {
    setAddons((prev) => prev.filter((row) => row.id !== id));
  }, []);

  const updateMeta = useCallback((patch: Partial<PackageSiteMeta>) => {
    setMeta((prev) => ({ ...prev, ...patch }));
  }, []);

  const value = useMemo(
    () => ({
      events,
      tiers,
      compareRows,
      addons,
      meta,
      addEvent,
      updateEvent,
      deleteEvent,
      addTier,
      updateTier,
      deleteTier,
      setCompareRows,
      addAddon,
      updateAddon,
      deleteAddon,
      updateMeta,
    }),
    [
      events,
      tiers,
      compareRows,
      addons,
      meta,
      addEvent,
      updateEvent,
      deleteEvent,
      addTier,
      updateTier,
      deleteTier,
      setCompareRows,
      addAddon,
      updateAddon,
      deleteAddon,
      updateMeta,
    ],
  );

  return <PackageOfferingsContext.Provider value={value}>{children}</PackageOfferingsContext.Provider>;
}

export function usePackageOfferings() {
  const ctx = useContext(PackageOfferingsContext);
  if (!ctx) throw new Error("usePackageOfferings must be used within PackageOfferingsProvider");
  return ctx;
}
