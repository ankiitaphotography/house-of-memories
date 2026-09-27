"use client";

import { useCallback, useState } from "react";

export function useLocalRows<T extends { id: number }>(seed: T[]) {
  const [rows, setRows] = useState<T[]>(() => seed);

  const addRow = useCallback((factory: (id: number) => T) => {
    setRows((prev) => {
      const id = Math.max(0, ...prev.map((row) => row.id)) + 1;
      return [factory(id), ...prev];
    });
  }, []);

  const updateRow = useCallback((id: number, patch: Partial<T>) => {
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }, []);

  const deleteRow = useCallback((id: number) => {
    setRows((prev) => prev.filter((row) => row.id !== id));
  }, []);

  return { rows, addRow, updateRow, deleteRow };
}
