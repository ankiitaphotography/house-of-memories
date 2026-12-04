"use client";

import { createContext, useCallback, useContext, useEffect, useMemo } from "react";
import { useBookings } from "@/components/providers/BookingsProvider";
import { deliveries as seed } from "@/data/dummy";
import {
  createDeliverySteps,
  deliveryItemsLabel,
  deliveryStatusFromSteps,
  normalizeDeliverySteps,
} from "@/data/delivery";
import { bookingNeedsDelivery } from "@/data/forms";
import { useDbCollection } from "@/hooks/useDbCollection";
import { todayKey } from "@/lib/format";
import type { Delivery, DeliveryStep } from "@/types";

interface DeliveriesContextValue {
  rows: Delivery[];
  refresh: () => Promise<void>;
  updateRow: (id: number, patch: Partial<Delivery>) => void;
  updateSteps: (id: number, steps: DeliveryStep[]) => void;
}

const DeliveriesContext = createContext<DeliveriesContextValue | undefined>(undefined);

function withSteps(rows: Delivery[]) {
  return rows.map((row) => {
    const steps = normalizeDeliverySteps(row.steps);
    return {
      ...row,
      steps,
      items: deliveryItemsLabel(steps),
      status: row.status ?? deliveryStatusFromSteps(steps),
    };
  });
}

export function DeliveriesProvider({ children }: { children: React.ReactNode }) {
  const { rows: bookings } = useBookings();
  const { rows, ready, refresh, replaceRows } = useDbCollection("deliveries", withSteps(seed));

  useEffect(() => {
    if (!ready) return;
    replaceRows((prev) => {
      const needed = bookings.filter((booking) => bookingNeedsDelivery(booking.status));
      const neededCodes = new Set(needed.map((booking) => booking.booking_code));
      let next = withSteps(prev).filter((row) => neededCodes.has(row.booking_code));
      let changed = next.length !== prev.length;

      next = next.map((row) => {
        const booking = needed.find((item) => item.booking_code === row.booking_code);
        if (!booking || row.client_name === booking.client_name) return row;
        changed = true;
        return { ...row, client_name: booking.client_name };
      });

      const existingCodes = new Set(next.map((row) => row.booking_code));
      const created: Delivery[] = [];
      let nextId = Math.max(0, ...next.map((row) => row.id));

      for (const booking of needed) {
        if (existingCodes.has(booking.booking_code)) continue;
        const dueDate = booking.event_dates[booking.event_dates.length - 1] ?? todayKey();
        const steps = createDeliverySteps(0);
        nextId += 1;
        created.push({
          id: nextId,
          booking_code: booking.booking_code,
          client_name: booking.client_name,
          items: deliveryItemsLabel(steps),
          editor: "",
          due_date: dueDate,
          status: "Queued",
          steps,
        });
        changed = true;
      }

      if (!changed) return prev;
      return [...created, ...next];
    });
  }, [bookings, ready, replaceRows]);

  const updateRow = useCallback(
    (id: number, patch: Partial<Delivery>) => {
      replaceRows((prev) =>
        prev.map((row) => {
          if (row.id !== id) return row;
          const steps = normalizeDeliverySteps(patch.steps ?? row.steps);
          return {
            ...row,
            ...patch,
            steps,
            items: deliveryItemsLabel(steps),
            status: patch.status ?? deliveryStatusFromSteps(steps),
          };
        }),
      );
    },
    [replaceRows],
  );

  const updateSteps = useCallback(
    (id: number, steps: DeliveryStep[]) => {
      updateRow(id, { steps: normalizeDeliverySteps(steps) });
    },
    [updateRow],
  );

  const value = useMemo(
    () => ({ rows, refresh, updateRow, updateSteps }),
    [rows, refresh, updateRow, updateSteps],
  );

  return <DeliveriesContext.Provider value={value}>{children}</DeliveriesContext.Provider>;
}

export function useDeliveries() {
  const ctx = useContext(DeliveriesContext);
  if (!ctx) {
    throw new Error("useDeliveries must be used within DeliveriesProvider");
  }
  return ctx;
}
