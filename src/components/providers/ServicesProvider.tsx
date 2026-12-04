"use client";

import { createContext, useContext, useMemo } from "react";
import { servicePackages as seed } from "@/data/dummy";
import { useDbCollection } from "@/hooks/useDbCollection";
import type { ServicePackage } from "@/types";

interface ServicesContextValue {
  rows: ServicePackage[];
  refresh: () => Promise<void>;
  addRow: (factory: (id: number) => ServicePackage) => void;
  updateRow: (id: number, patch: Partial<ServicePackage>) => void;
  deleteRow: (id: number) => void;
  replaceRows: (next: ServicePackage[] | ((prev: ServicePackage[]) => ServicePackage[])) => void;
}

const ServicesContext = createContext<ServicesContextValue | undefined>(undefined);

export function ServicesProvider({ children }: { children: React.ReactNode }) {
  const { rows, refresh, addRow, updateRow, deleteRow, replaceRows } = useDbCollection("services", seed);
  const value = useMemo(
    () => ({ rows, refresh, addRow, updateRow, deleteRow, replaceRows }),
    [rows, refresh, addRow, updateRow, deleteRow, replaceRows],
  );
  return <ServicesContext.Provider value={value}>{children}</ServicesContext.Provider>;
}

export function useServices() {
  const ctx = useContext(ServicesContext);
  if (!ctx) {
    throw new Error("useServices must be used within ServicesProvider");
  }
  return ctx;
}
