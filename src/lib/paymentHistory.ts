import { todayKey } from "@/lib/format";
import type { PaymentHistoryEntry, PaymentStatus } from "@/types";

export function payoutKey(row: { member_name: string; booking_code: string; event_date: string }) {
  return `${row.member_name}|${row.booking_code}|${row.event_date}`;
}

export function paymentStatusFromPaid(amount: number, paid: number, dueDate?: string): PaymentStatus {
  if (paid >= amount && amount > 0) return "Paid";
  if (paid > 0) return "Partial";
  if (dueDate && dueDate < todayKey()) return "Overdue";
  return "Pending";
}

export function appendPaidHistory(history: PaymentHistoryEntry[], previousPaid: number, newPaid: number) {
  if (previousPaid === newPaid) return history;
  const id = Math.max(0, ...history.map((entry) => entry.id)) + 1;
  return [
    ...history,
    {
      id,
      previous_paid: previousPaid,
      new_paid: newPaid,
      created_at: new Date().toISOString(),
    },
  ];
}
