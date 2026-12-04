"use client";

import { createContext, useContext, useMemo } from "react";
import { bookings as seed } from "@/data/dummy";
import { useDbCollection } from "@/hooks/useDbCollection";
import type { Booking } from "@/types";

interface BookingsContextValue {
  rows: Booking[];
  ready: boolean;
  refresh: () => Promise<void>;
  addRow: (factory: (id: number) => Booking) => void;
  updateRow: (id: number, patch: Partial<Booking>) => void;
  deleteRow: (id: number) => void;
  replaceRows: (next: Booking[] | ((prev: Booking[]) => Booking[])) => void;
}

const BookingsContext = createContext<BookingsContextValue | undefined>(undefined);

export function BookingsProvider({ children }: { children: React.ReactNode }) {
  const { rows, ready, refresh, addRow, updateRow, deleteRow, replaceRows } = useDbCollection(
    "bookings",
    seed,
  );
  const value = useMemo(
    () => ({ rows, ready, refresh, addRow, updateRow, deleteRow, replaceRows }),
    [rows, ready, refresh, addRow, updateRow, deleteRow, replaceRows],
  );
  return <BookingsContext.Provider value={value}>{children}</BookingsContext.Provider>;
}

export function useBookings() {
  const ctx = useContext(BookingsContext);
  if (!ctx) {
    throw new Error("useBookings must be used within BookingsProvider");
  }
  return ctx;
}
