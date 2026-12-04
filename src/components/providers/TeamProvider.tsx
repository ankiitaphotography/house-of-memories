"use client";

import { createContext, useContext, useMemo } from "react";
import { teamMembers as seed } from "@/data/dummy";
import { useDbCollection } from "@/hooks/useDbCollection";
import type { TeamMember } from "@/types";

interface TeamContextValue {
  rows: TeamMember[];
  refresh: () => Promise<void>;
  addRow: (factory: (id: number) => TeamMember) => void;
  updateRow: (id: number, patch: Partial<TeamMember>) => void;
  deleteRow: (id: number) => void;
}

const TeamContext = createContext<TeamContextValue | undefined>(undefined);

export function TeamProvider({ children }: { children: React.ReactNode }) {
  const { rows, refresh, addRow, updateRow, deleteRow } = useDbCollection("team", seed);
  const value = useMemo(
    () => ({ rows, refresh, addRow, updateRow, deleteRow }),
    [rows, refresh, addRow, updateRow, deleteRow],
  );
  return <TeamContext.Provider value={value}>{children}</TeamContext.Provider>;
}

export function useTeam() {
  const ctx = useContext(TeamContext);
  if (!ctx) {
    throw new Error("useTeam must be used within TeamProvider");
  }
  return ctx;
}
