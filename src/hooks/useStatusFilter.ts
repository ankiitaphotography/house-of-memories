"use client";

import { useMemo, useState } from "react";

export function countByStatus<T>(rows: T[], getStatus: (row: T) => string, options: readonly string[]) {
  const counts: Record<string, number> = { All: rows.length };
  for (const option of options) {
    counts[option] = rows.filter((row) => getStatus(row) === option).length;
  }
  return counts;
}

export function useStatusFilter<T, S extends string>(
  rows: T[],
  options: readonly S[],
  getStatus: (row: T) => S,
  searchText: (row: T) => string,
) {
  const [query, setQuery] = useState("");
  const [statusTab, setStatusTab] = useState<S | "All">("All");

  const counts = useMemo(() => countByStatus(rows, getStatus, options), [rows, getStatus, options]);

  const visible = useMemo(
    () =>
      rows.filter((row) => {
        const matchesTab = statusTab === "All" || getStatus(row) === statusTab;
        const matchesQuery = searchText(row).toLowerCase().includes(query.toLowerCase());
        return matchesTab && matchesQuery;
      }),
    [getStatus, query, rows, searchText, statusTab],
  );

  return { query, setQuery, statusTab, setStatusTab, counts, visible };
}
