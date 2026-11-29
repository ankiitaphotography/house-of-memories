"use client";

import { createContext, useContext, useMemo } from "react";
import { enquiries as seed } from "@/data/dummy";
import { useDbCollection } from "@/hooks/useDbCollection";
import type { Enquiry } from "@/types";

interface EnquiriesContextValue {
  rows: Enquiry[];
  addRow: (factory: (id: number) => Enquiry) => void;
  updateRow: (id: number, patch: Partial<Enquiry>) => void;
  deleteRow: (id: number) => void;
}

const EnquiriesContext = createContext<EnquiriesContextValue | undefined>(undefined);

export function EnquiriesProvider({ children }: { children: React.ReactNode }) {
  const { rows, addRow, updateRow, deleteRow } = useDbCollection("enquiries", seed);
  const value = useMemo(() => ({ rows, addRow, updateRow, deleteRow }), [rows, addRow, updateRow, deleteRow]);
  return <EnquiriesContext.Provider value={value}>{children}</EnquiriesContext.Provider>;
}

export function useEnquiries() {
  const ctx = useContext(EnquiriesContext);
  if (!ctx) {
    throw new Error("useEnquiries must be used within EnquiriesProvider");
  }
  return ctx;
}
