"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { bookings as seed } from "@/data/dummy";
import type { Booking } from "@/types";

interface BookingsContextValue {
  rows: Booking[];
  addRow: (factory: (id: number) => Booking) => void;
  updateRow: (id: number, patch: Partial<Booking>) => void;
  deleteRow: (id: number) => void;
}

const BookingsContext = createContext<BookingsContextValue | undefined>(undefined);

export function BookingsProvider({ children }: { children: React.ReactNode }) {
  const [rows, setRows] = useState<Booking[]>(() => seed);

  const addRow = useCallback((factory: (id: number) => Booking) => {
    setRows((prev) => {
      const id = Math.max(0, ...prev.map((row) => row.id)) + 1;
      return [factory(id), ...prev];
    });
  }, []);

  const updateRow = useCallback((id: number, patch: Partial<Booking>) => {
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }, []);

  const deleteRow = useCallback((id: number) => {
    setRows((prev) => prev.filter((row) => row.id !== id));
  }, []);

  const value = useMemo(() => ({ rows, addRow, updateRow, deleteRow }), [rows, addRow, updateRow, deleteRow]);

  return <BookingsContext.Provider value={value}>{children}</BookingsContext.Provider>;
}

export function useBookings() {
  const ctx = useContext(BookingsContext);
  if (!ctx) {
    throw new Error("useBookings must be used within BookingsProvider");
  }
  return ctx;
}
