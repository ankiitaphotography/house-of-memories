"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { teamMembers as seed } from "@/data/dummy";
import type { TeamMember } from "@/types";

interface TeamContextValue {
  rows: TeamMember[];
  addRow: (factory: (id: number) => TeamMember) => void;
  updateRow: (id: number, patch: Partial<TeamMember>) => void;
  deleteRow: (id: number) => void;
}

const TeamContext = createContext<TeamContextValue | undefined>(undefined);

export function TeamProvider({ children }: { children: React.ReactNode }) {
  const [rows, setRows] = useState<TeamMember[]>(() => seed);

  const addRow = useCallback((factory: (id: number) => TeamMember) => {
    setRows((prev) => {
      const id = Math.max(0, ...prev.map((row) => row.id)) + 1;
      return [factory(id), ...prev];
    });
  }, []);

  const updateRow = useCallback((id: number, patch: Partial<TeamMember>) => {
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }, []);

  const deleteRow = useCallback((id: number) => {
    setRows((prev) => prev.filter((row) => row.id !== id));
  }, []);

  const value = useMemo(() => ({ rows, addRow, updateRow, deleteRow }), [rows, addRow, updateRow, deleteRow]);

  return <TeamContext.Provider value={value}>{children}</TeamContext.Provider>;
}

export function useTeam() {
  const ctx = useContext(TeamContext);
  if (!ctx) {
    throw new Error("useTeam must be used within TeamProvider");
  }
  return ctx;
}
