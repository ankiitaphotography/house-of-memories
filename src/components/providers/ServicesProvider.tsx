"use client";

import { createContext, useContext, useMemo } from "react";
import { servicePackages as seed } from "@/data/dummy";
import { useDbCollection } from "@/hooks/useDbCollection";
import type { ServicePackage } from "@/types";

interface ServicesContextValue {
  rows: ServicePackage[];
  addRow: (factory: (id: number) => ServicePackage) => void;
  updateRow: (id: number, patch: Partial<ServicePackage>) => void;
  deleteRow: (id: number) => void;
}

const ServicesContext = createContext<ServicesContextValue | undefined>(undefined);

export function ServicesProvider({ children }: { children: React.ReactNode }) {
  const { rows, addRow, updateRow, deleteRow } = useDbCollection("services", seed);
  const value = useMemo(() => ({ rows, addRow, updateRow, deleteRow }), [rows, addRow, updateRow, deleteRow]);
  return <ServicesContext.Provider value={value}>{children}</ServicesContext.Provider>;
}

export function useServices() {
  const ctx = useContext(ServicesContext);
  if (!ctx) {
    throw new Error("useServices must be used within ServicesProvider");
  }
  return ctx;
}
