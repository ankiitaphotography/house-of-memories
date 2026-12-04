"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { clients as seed } from "@/data/dummy";
import { useDbCollection } from "@/hooks/useDbCollection";
import type { Client } from "@/types";

interface ClientsContextValue {
  rows: Client[];
  refresh: () => Promise<void>;
  addRow: (factory: (id: number) => Client) => void;
  updateRow: (id: number, patch: Partial<Client>) => void;
  deleteRow: (id: number) => void;
  upsertFromEnquiry: (details: { name: string; email: string; phone: string; venue: string }) => number;
}

const ClientsContext = createContext<ClientsContextValue | undefined>(undefined);

export function ClientsProvider({ children }: { children: React.ReactNode }) {
  const { rows, refresh, addRow, updateRow, deleteRow, replaceRows } = useDbCollection("clients", seed);

  const upsertFromEnquiry = useCallback(
    (details: { name: string; email: string; phone: string; venue: string }) => {
      let clientId = 0;
      replaceRows((prev) => {
        const email = details.email.trim().toLowerCase();
        const existing = prev.find((row) => row.email.toLowerCase() === email);
        if (existing) {
          clientId = existing.id;
          return prev.map((row) =>
            row.id === existing.id
              ? {
                  ...row,
                  name: details.name,
                  phone: details.phone,
                  venue: details.venue,
                  events: Math.max(row.events, 1),
                }
              : row,
          );
        }
        clientId = Math.max(0, ...prev.map((row) => row.id)) + 1;
        return [
          {
            id: clientId,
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
      return clientId;
    },
    [replaceRows],
  );

  const value = useMemo(
    () => ({ rows, refresh, addRow, updateRow, deleteRow, upsertFromEnquiry }),
    [rows, refresh, addRow, updateRow, deleteRow, upsertFromEnquiry],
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
