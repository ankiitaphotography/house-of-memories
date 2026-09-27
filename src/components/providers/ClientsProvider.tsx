"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { clients as seed } from "@/data/dummy";
import type { Client } from "@/types";

interface ClientsContextValue {
  rows: Client[];
  addRow: (factory: (id: number) => Client) => void;
  updateRow: (id: number, patch: Partial<Client>) => void;
  deleteRow: (id: number) => void;
  upsertFromEnquiry: (details: { name: string; email: string; phone: string; venue: string }) => void;
}

const ClientsContext = createContext<ClientsContextValue | undefined>(undefined);

export function ClientsProvider({ children }: { children: React.ReactNode }) {
  const [rows, setRows] = useState<Client[]>(() => seed);

  const addRow = useCallback((factory: (id: number) => Client) => {
    setRows((prev) => {
      const id = Math.max(0, ...prev.map((row) => row.id)) + 1;
      return [factory(id), ...prev];
    });
  }, []);

  const updateRow = useCallback((id: number, patch: Partial<Client>) => {
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }, []);

  const deleteRow = useCallback((id: number) => {
    setRows((prev) => prev.filter((row) => row.id !== id));
  }, []);

  const upsertFromEnquiry = useCallback((details: { name: string; email: string; phone: string; venue: string }) => {
    setRows((prev) => {
      const email = details.email.trim().toLowerCase();
      const existing = prev.find((row) => row.email.toLowerCase() === email);
      if (existing) {
        return prev.map((row) =>
          row.id === existing.id
            ? { ...row, name: details.name, phone: details.phone, venue: details.venue }
            : row,
        );
      }
      const id = Math.max(0, ...prev.map((row) => row.id)) + 1;
      return [
        {
          id,
          name: details.name,
          email: details.email.trim(),
          phone: details.phone,
          venue: details.venue,
          events: 1,
          created_at: new Date().toISOString().slice(0, 10),
        },
        ...prev,
      ];
    });
  }, []);

  const value = useMemo(
    () => ({ rows, addRow, updateRow, deleteRow, upsertFromEnquiry }),
    [rows, addRow, updateRow, deleteRow, upsertFromEnquiry],
  );

  return <ClientsContext.Provider value={value}>{children}</ClientsContext.Provider>;
}

export function useClients() {
  const ctx = useContext(ClientsContext);
  if (!ctx) {
    throw new Error("useClients must be used within ClientsProvider");
  }
  return ctx;
}
