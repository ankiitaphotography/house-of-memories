"use client";

import { createContext, useCallback, useContext, useEffect, useMemo } from "react";
import { useBookings } from "@/components/providers/BookingsProvider";
import { payments as seed } from "@/data/dummy";
import { bookingNeedsClientPayment } from "@/data/forms";
import { useDbCollection } from "@/hooks/useDbCollection";
import { todayKey } from "@/lib/format";
import { appendPaidHistory, paymentStatusFromPaid } from "@/lib/paymentHistory";
import type { Payment } from "@/types";

interface PaymentsContextValue {
  rows: Payment[];
  refresh: () => Promise<void>;
  updateRow: (id: number, patch: Partial<Payment>) => void;
}

const PaymentsContext = createContext<PaymentsContextValue | undefined>(undefined);

function nextInvoiceNo(rows: Payment[]) {
  const max = rows.reduce((highest, row) => {
    const value = Number(row.invoice_no.replace(/\D/g, ""));
    return Number.isFinite(value) ? Math.max(highest, value) : highest;
  }, 1180);
  return `INV-${max + 1}`;
}

function withHistory(rows: Payment[]) {
  return rows.map((row) => ({ ...row, history: row.history ?? [] }));
}

export function PaymentsProvider({ children }: { children: React.ReactNode }) {
  const { rows: bookings } = useBookings();
  const { rows, ready, refresh, replaceRows } = useDbCollection("payments", withHistory(seed));

  useEffect(() => {
    if (!ready) return;
    replaceRows((prev) => {
      const needed = bookings.filter((booking) => bookingNeedsClientPayment(booking.status));
      let next = withHistory(prev);
      let changed = false;

      next = next.map((row) => {
        const booking = needed.find((item) => item.booking_code === row.booking_code);
        if (!booking) return row;
        if (row.client_name === booking.client_name && row.amount === booking.amount) return row;
        changed = true;
        return {
          ...row,
          client_name: booking.client_name,
          amount: booking.amount,
          status: paymentStatusFromPaid(booking.amount, row.paid, row.due_date),
        };
      });

      const existingCodes = new Set(next.map((row) => row.booking_code));
      const created: Payment[] = [];
      let nextId = Math.max(0, ...next.map((row) => row.id));
      let invoiceCursor = next;

      for (const booking of needed) {
        if (existingCodes.has(booking.booking_code)) continue;
        nextId += 1;
        const dueDate = booking.event_dates[0] ?? todayKey();
        invoiceCursor = [...created, ...next];
        created.push({
          id: nextId,
          invoice_no: nextInvoiceNo(invoiceCursor),
          client_name: booking.client_name,
          booking_code: booking.booking_code,
          amount: booking.amount,
          paid: 0,
          status: paymentStatusFromPaid(booking.amount, 0, dueDate),
          due_date: dueDate,
          history: [],
        });
        changed = true;
      }

      if (!changed) return prev;
      return [...created, ...next];
    });
  }, [bookings, ready, replaceRows]);

  const updateRow = useCallback(
    (id: number, patch: Partial<Payment>) => {
      replaceRows((prev) =>
        prev.map((row) => {
          if (row.id !== id) return row;
          const paid = patch.paid ?? row.paid;
          const dueDate = patch.due_date ?? row.due_date;
          const amount = patch.amount ?? row.amount;
          return {
            ...row,
            ...patch,
            paid,
            due_date: dueDate,
            amount,
            history: appendPaidHistory(row.history, row.paid, paid),
            status: patch.status ?? paymentStatusFromPaid(amount, paid, dueDate),
          };
        }),
      );
    },
    [replaceRows],
  );

  const value = useMemo(() => ({ rows, refresh, updateRow }), [rows, refresh, updateRow]);

  return <PaymentsContext.Provider value={value}>{children}</PaymentsContext.Provider>;
}

export function usePayments() {
  const ctx = useContext(PaymentsContext);
  if (!ctx) {
    throw new Error("usePayments must be used within PaymentsProvider");
  }
  return ctx;
}
