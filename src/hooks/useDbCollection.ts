"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { apiUrl } from "@/lib/api";
import type { StoreCollection } from "@/lib/store";

async function fetchCollection<T>(collection: StoreCollection, fallback: T): Promise<T> {
  const response = await fetch(apiUrl(`/store/${collection}`), { cache: "no-store" });
  if (!response.ok) return fallback;
  const data = (await response.json()) as T | null;
  return data == null ? fallback : data;
}

async function saveCollection<T>(collection: StoreCollection, data: T) {
  const response = await fetch(apiUrl(`/store/${collection}`), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error || "Failed to save");
  }
}

export function useDbCollection<T extends { id: number }>(collection: StoreCollection, fallback: T[]) {
  // Start empty to avoid showing stale local seed before DB data arrives.
  const [rows, setRows] = useState<T[]>([]);
  const [ready, setReady] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const rowsRef = useRef(rows);
  const revisionRef = useRef(0);
  const fallbackRef = useRef(fallback);
  fallbackRef.current = fallback;
  useEffect(() => {
    rowsRef.current = rows;
  }, [rows]);

  useEffect(() => {
    let cancelled = false;
    const startedAtRevision = revisionRef.current;
    setRefreshing(true);
    fetchCollection(collection, fallbackRef.current)
      .then((data) => {
        if (cancelled || revisionRef.current !== startedAtRevision) return;
        const next = Array.isArray(data) ? data : fallbackRef.current;
        rowsRef.current = next;
        setRows(next);
      })
      .finally(() => {
        if (!cancelled) {
          setReady(true);
          setRefreshing(false);
        }
      });
    return () => {
      cancelled = true;
    };
    // fallback is intentional seed snapshot
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collection]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const data = await fetchCollection(collection, fallbackRef.current);
      const next = Array.isArray(data) ? data : fallbackRef.current;
      rowsRef.current = next;
      setRows(next);
    } finally {
      setReady(true);
      setRefreshing(false);
    }
  }, [collection]);

  const persist = useCallback(
    async (next: T[]) => {
      revisionRef.current += 1;
      rowsRef.current = next;
      setRows(next);
      try {
        await saveCollection(collection, next);
      } catch {
        // Keep optimistic UI; next successful mutation can rewrite.
      }
    },
    [collection],
  );

  const addRow = useCallback(
    (factory: (id: number) => T) => {
      const prev = rowsRef.current;
      const id = Math.max(0, ...prev.map((row) => row.id)) + 1;
      void persist([factory(id), ...prev]);
    },
    [persist],
  );

  const updateRow = useCallback(
    (id: number, patch: Partial<T>) => {
      const next = rowsRef.current.map((row) => (row.id === id ? { ...row, ...patch } : row));
      void persist(next);
    },
    [persist],
  );

  const deleteRow = useCallback(
    (id: number) => {
      void persist(rowsRef.current.filter((row) => row.id !== id));
    },
    [persist],
  );

  const replaceRows = useCallback(
    (next: T[] | ((prev: T[]) => T[])) => {
      const resolved = typeof next === "function" ? next(rowsRef.current) : next;
      void persist(resolved);
    },
    [persist],
  );

  return { rows, ready, refreshing, refresh, addRow, updateRow, deleteRow, replaceRows, setRows: replaceRows };
}

export function useDbDocument<T>(collection: StoreCollection, fallback: T) {
  // Start with fallback only if the API call fails.
  const [data, setData] = useState<T>(fallback);
  const [ready, setReady] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const dataRef = useRef(data);
  const fallbackRef = useRef(fallback);
  fallbackRef.current = fallback;
  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  useEffect(() => {
    let cancelled = false;
    setRefreshing(true);
    fetchCollection(collection, fallbackRef.current)
      .then((value) => {
        if (cancelled) return;
        const next = value ?? fallbackRef.current;
        dataRef.current = next;
        setData(next);
      })
      .finally(() => {
        if (!cancelled) {
          setReady(true);
          setRefreshing(false);
        }
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collection]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const value = await fetchCollection(collection, fallbackRef.current);
      const next = value ?? fallbackRef.current;
      dataRef.current = next;
      setData(next);
    } finally {
      setReady(true);
      setRefreshing(false);
    }
  }, [collection]);

  const replace = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved = typeof next === "function" ? (next as (prev: T) => T)(dataRef.current) : next;
      dataRef.current = resolved;
      setData(resolved);
      void saveCollection(collection, resolved).catch(() => undefined);
    },
    [collection],
  );

  return { data, ready, refreshing, refresh, replace };
}
