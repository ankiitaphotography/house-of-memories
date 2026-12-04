"use client";

import { createContext, useCallback, useContext, useEffect, useMemo } from "react";
import { useAssignments } from "@/components/providers/AssignmentsProvider";
import { useBookings } from "@/components/providers/BookingsProvider";
import { usePackageOfferings } from "@/components/providers/PackageOfferingsProvider";
import { useTeam } from "@/components/providers/TeamProvider";
import { teamPayments as seed } from "@/data/dummy";
import { useDbCollection } from "@/hooks/useDbCollection";
import { teamChargeForAssignment } from "@/lib/charges";
import { appendPaidHistory, paymentStatusFromPaid, payoutKey } from "@/lib/paymentHistory";
import type { TeamPayment } from "@/types";

interface TeamPaymentsContextValue {
  rows: TeamPayment[];
  refresh: () => Promise<void>;
  updateRow: (id: number, patch: Partial<TeamPayment>) => void;
}

const TeamPaymentsContext = createContext<TeamPaymentsContextValue | undefined>(undefined);

function nextPayoutNo(rows: TeamPayment[]) {
  const max = rows.reduce((highest, row) => {
    const value = Number(row.payout_no.replace(/\D/g, ""));
    return Number.isFinite(value) ? Math.max(highest, value) : highest;
  }, 500);
  return `PAY-${max + 1}`;
}

function withHistory(rows: TeamPayment[]) {
  return rows.map((row) => ({ ...row, history: row.history ?? [] }));
}

export function TeamPaymentsProvider({ children }: { children: React.ReactNode }) {
  const { rows: assignments } = useAssignments();
  const { rows: bookings } = useBookings();
  const { events: packageEvents, tiers: packageTiers } = usePackageOfferings();
  const { rows: team } = useTeam();
  const { rows, ready, refresh, replaceRows } = useDbCollection("team_payments", withHistory(seed));

  useEffect(() => {
    if (!ready) return;
    replaceRows((prev) => {
      const assignmentKeys = new Set(assignments.map((row) => payoutKey(row)));
      let next = withHistory(prev).filter((row) => assignmentKeys.has(payoutKey(row)));
      let changed = next.length !== prev.length;

      next = next.map((row) => {
        const assignment = assignments.find((item) => payoutKey(item) === payoutKey(row));
        if (!assignment) return row;
        const charge = teamChargeForAssignment(assignment, bookings, packageEvents, packageTiers, team);
        if (row.amount === charge.amount && row.basis === charge.basis) return row;
        changed = true;
        return {
          ...row,
          basis: charge.basis,
          amount: charge.amount,
          status: paymentStatusFromPaid(charge.amount, row.paid, row.due_date),
        };
      });

      const existingKeys = new Set(next.map((row) => payoutKey(row)));
      const created: TeamPayment[] = [];
      let nextId = Math.max(0, ...next.map((row) => row.id));
      let payoutCursor = next;

      for (const assignment of assignments) {
        if (existingKeys.has(payoutKey(assignment))) continue;
        const charge = teamChargeForAssignment(assignment, bookings, packageEvents, packageTiers, team);
        nextId += 1;
        payoutCursor = [...created, ...next];
        created.push({
          id: nextId,
          payout_no: nextPayoutNo(payoutCursor),
          member_name: assignment.member_name,
          booking_code: assignment.booking_code,
          event_date: assignment.event_date,
          basis: charge.basis,
          amount: charge.amount,
          paid: 0,
          status: paymentStatusFromPaid(charge.amount, 0, assignment.event_date),
          due_date: assignment.event_date,
          history: [],
        });
        changed = true;
      }

      if (!changed) return prev;
      return [...created, ...next];
    });
  }, [assignments, bookings, packageEvents, packageTiers, ready, replaceRows, team]);

  const updateRow = useCallback(
    (id: number, patch: Partial<TeamPayment>) => {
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

  return <TeamPaymentsContext.Provider value={value}>{children}</TeamPaymentsContext.Provider>;
}

export function useTeamPayments() {
  const ctx = useContext(TeamPaymentsContext);
  if (!ctx) {
    throw new Error("useTeamPayments must be used within TeamPaymentsProvider");
  }
  return ctx;
}
