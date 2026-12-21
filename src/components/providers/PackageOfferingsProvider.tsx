"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import {
  packageAddons as addonSeed,
  packageCompareRows as compareSeed,
  packageEvents as eventSeed,
  packageSiteMeta as metaSeed,
  packageTiers as tierSeed,
} from "@/data/packages";
import { useDbCollection, useDbDocument } from "@/hooks/useDbCollection";
import { displayCoverUrl } from "@/lib/coverUrl";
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
  metaReady: boolean;
  tiersReady: boolean;
  ready: boolean;
  refresh: () => Promise<void>;
  addEvent: (factory: (id: number) => PackageEvent) => void;
  updateEvent: (id: number, patch: Partial<PackageEvent>) => void;
  reorderEvents: (orderedIds: number[]) => void;
  deleteEvent: (id: number) => void;
  /** Move tiers/compare off duplicateId, then remove the duplicate package event. */
  mergeEvents: (keeperId: number, duplicateId: number) => void;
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
  const {
    rows: eventRows,
    ready: eventsReady,
    refresh: refreshEvents,
    replaceRows: replaceEvents,
  } = useDbCollection("package_events", eventSeed);
  const events = useMemo(
    () => eventRows.map((row) => ({ ...row, cover: displayCoverUrl(row.cover) })),
    [eventRows],
  );
  const {
    rows: tiers,
    ready: tiersReady,
    refresh: refreshTiers,
    addRow: addTier,
    updateRow: updateTierRow,
    deleteRow: deleteTierRow,
    replaceRows: replaceTiers,
  } = useDbCollection("package_tiers", tierSeed);
  const {
    rows: compareRows,
    ready: compareReady,
    refresh: refreshCompare,
    replaceRows: replaceCompare,
  } = useDbCollection("package_compare", compareSeed);
  const {
    rows: addons,
    ready: addonsReady,
    refresh: refreshAddons,
    replaceRows: replaceAddons,
  } = useDbCollection("package_addons", addonSeed);
  const {
    data: metaData,
    ready: metaReady,
    refresh: refreshMeta,
    replace: replaceMeta,
  } = useDbDocument("package_meta", metaSeed);
  const meta = useMemo(() => {
    const base = metaData ?? metaSeed;
    return { ...base, hero_image: displayCoverUrl(base.hero_image) };
  }, [metaData, metaSeed]);

  const refresh = useCallback(async () => {
    await Promise.all([
      refreshEvents(),
      refreshTiers(),
      refreshCompare(),
      refreshAddons(),
      refreshMeta(),
    ]);
  }, [refreshAddons, refreshCompare, refreshEvents, refreshMeta, refreshTiers]);

  const addEvent = useCallback(
    (factory: (id: number) => PackageEvent) => {
      replaceEvents((prev) => {
        const id = Math.max(0, ...prev.map((row) => row.id)) + 1;
        return [...prev, factory(id)].sort((a, b) => a.display_order - b.display_order);
      });
    },
    [replaceEvents],
  );

  const updateEvent = useCallback(
    (id: number, patch: Partial<PackageEvent>) => {
      replaceEvents((prev) =>
        prev
          .map((row) => (row.id === id ? { ...row, ...patch } : row))
          .sort((a, b) => a.display_order - b.display_order),
      );
    },
    [replaceEvents],
  );

  const reorderEvents = useCallback(
    (orderedIds: number[]) => {
      if (!orderedIds.length) return;
      replaceEvents((prev) => {
        const byId = new Map(prev.map((row) => [row.id, row]));
        const ordered = orderedIds
          .map((id, index) => {
            const row = byId.get(id);
            return row ? { ...row, display_order: index + 1 } : null;
          })
          .filter((row): row is PackageEvent => row != null);
        const tail = prev
          .filter((row) => !orderedIds.includes(row.id))
          .map((row, index) => ({ ...row, display_order: ordered.length + index + 1 }));
        return [...ordered, ...tail].sort((a, b) => a.display_order - b.display_order);
      });
    },
    [replaceEvents],
  );

  const deleteEvent = useCallback(
    (id: number) => {
      replaceEvents((prev) => prev.filter((row) => row.id !== id));
      replaceTiers((prev) => prev.filter((row) => row.event_id !== id));
      replaceCompare((prev) => prev.filter((row) => row.event_id !== id));
    },
    [replaceCompare, replaceEvents, replaceTiers],
  );

  const mergeEvents = useCallback(
    (keeperId: number, duplicateId: number) => {
      if (keeperId === duplicateId) return;
      replaceTiers((prev) =>
        prev.map((row) => (row.event_id === duplicateId ? { ...row, event_id: keeperId } : row)),
      );
      replaceCompare((prev) => {
        const keeperHasRows = prev.some((row) => row.event_id === keeperId);
        const fromDuplicate = prev.filter((row) => row.event_id === duplicateId);
        const withoutDuplicate = prev.filter((row) => row.event_id !== duplicateId);
        if (!keeperHasRows && fromDuplicate.length) {
          return [...withoutDuplicate, ...fromDuplicate.map((row) => ({ ...row, event_id: keeperId }))];
        }
        return withoutDuplicate;
      });
      replaceEvents((prev) => prev.filter((row) => row.id !== duplicateId));
    },
    [replaceCompare, replaceEvents, replaceTiers],
  );

  const updateTier = useCallback(
    (id: number, patch: Partial<PackageTier>) => {
      const current = tiers.find((row) => row.id === id);
      updateTierRow(id, patch);
      if (!current?.slug || !patch.slug || patch.slug === current.slug) return;
      const previousSlug = current.slug;
      const nextSlug = patch.slug;
      replaceCompare((prev) =>
        prev.map((row) => {
          if (row.event_id !== current.event_id || !(previousSlug in row.values)) return row;
          const values = { ...row.values };
          values[nextSlug] = values[previousSlug];
          delete values[previousSlug];
          return { ...row, values };
        }),
      );
    },
    [replaceCompare, tiers, updateTierRow],
  );

  const deleteTier = useCallback(
    (id: number) => {
      const current = tiers.find((row) => row.id === id);
      deleteTierRow(id);
      if (!current) return;
      replaceCompare((prev) =>
        prev.map((row) => {
          if (row.event_id !== current.event_id || !(current.slug in row.values)) return row;
          const values = { ...row.values };
          delete values[current.slug];
          return { ...row, values };
        }),
      );
    },
    [deleteTierRow, replaceCompare, tiers],
  );

  const setCompareRows = useCallback(
    (eventId: number, rows: PackageCompareRow[]) => {
      replaceCompare((prev) => [...prev.filter((row) => row.event_id !== eventId), ...rows]);
    },
    [replaceCompare],
  );

  const addAddon = useCallback(
    (factory: (id: number) => PackageAddon) => {
      replaceAddons((prev) => {
        const id = Math.max(0, ...prev.map((row) => row.id)) + 1;
        return [...prev, factory(id)].sort((a, b) => a.display_order - b.display_order);
      });
    },
    [replaceAddons],
  );

  const updateAddon = useCallback(
    (id: number, patch: Partial<PackageAddon>) => {
      replaceAddons((prev) =>
        prev
          .map((row) => (row.id === id ? { ...row, ...patch } : row))
          .sort((a, b) => a.display_order - b.display_order),
      );
    },
    [replaceAddons],
  );

  const deleteAddon = useCallback(
    (id: number) => {
      replaceAddons((prev) => prev.filter((row) => row.id !== id));
    },
    [replaceAddons],
  );

  const updateMeta = useCallback(
    (patch: Partial<PackageSiteMeta>) => {
      replaceMeta((prev) => ({ ...prev, ...patch }));
    },
    [replaceMeta],
  );

  const value = useMemo(
    () => ({
      events,
      tiers,
      compareRows,
      addons,
      meta,
      metaReady,
      tiersReady,
      ready: eventsReady && tiersReady && compareReady && addonsReady && metaReady,
      refresh,
      addEvent,
      updateEvent,
      reorderEvents,
      deleteEvent,
      mergeEvents,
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
      eventRows,
      events,
      tiers,
      compareRows,
      addons,
      meta,
      eventsReady,
      tiersReady,
      compareReady,
      addonsReady,
      metaReady,
      refresh,
      addEvent,
      updateEvent,
      reorderEvents,
      deleteEvent,
      mergeEvents,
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
