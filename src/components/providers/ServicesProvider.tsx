"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { servicePackages as seed } from "@/data/dummy";
import type { ServicePackage } from "@/types";

interface ServicesContextValue {
  rows: ServicePackage[];
  addRow: (factory: (id: number) => ServicePackage) => void;
  updateRow: (id: number, patch: Partial<ServicePackage>) => void;
  deleteRow: (id: number) => void;
}

const ServicesContext = createContext<ServicesContextValue | undefined>(undefined);

export function ServicesProvider({ children }: { children: React.ReactNode }) {
  const [rows, setRows] = useState<ServicePackage[]>(() => seed);

  const addRow = useCallback((factory: (id: number) => ServicePackage) => {
    setRows((prev) => {
      const id = Math.max(0, ...prev.map((row) => row.id)) + 1;
      return [factory(id), ...prev];
    });
  }, []);

  const updateRow = useCallback((id: number, patch: Partial<ServicePackage>) => {
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }, []);

  const deleteRow = useCallback((id: number) => {
    setRows((prev) => prev.filter((row) => row.id !== id));
  }, []);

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
