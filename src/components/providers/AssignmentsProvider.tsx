"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { useTeam } from "@/components/providers/TeamProvider";
import { assignments as seed } from "@/data/dummy";
import { useDbCollection } from "@/hooks/useDbCollection";
import type { Assignment, TeamMember } from "@/types";

export interface DateAssignmentDraft {
  event_date: string;
  member_names: string[];
  status: Assignment["status"];
}

interface AssignmentsContextValue {
  rows: Assignment[];
  refresh: () => Promise<void>;
  addRow: (factory: (id: number) => Assignment) => void;
  updateRow: (id: number, patch: Partial<Assignment>) => void;
  deleteRow: (id: number) => void;
  replaceRows: (next: Assignment[] | ((prev: Assignment[]) => Assignment[])) => void;
  syncBookingAssignments: (
    bookingCode: string,
    details: { event_type: string; location: string },
    drafts: DateAssignmentDraft[],
  ) => void;
}

const AssignmentsContext = createContext<AssignmentsContextValue | undefined>(undefined);

function locationFromVenue(venue: string) {
  const parts = venue.split(",").map((part) => part.trim()).filter(Boolean);
  return parts[parts.length - 1] || venue;
}

function roleForMember(name: string, members: TeamMember[]) {
  return members.find((member) => member.name === name)?.role ?? "";
}

export function isMemberBusyOnDate(
  assignmentRows: Assignment[],
  memberName: string,
  eventDate: string,
  bookingCode?: string,
) {
  return assignmentRows.some(
    (row) =>
      row.member_name === memberName &&
      row.event_date === eventDate &&
      row.booking_code !== bookingCode,
  );
}

export function AssignmentsProvider({ children }: { children: React.ReactNode }) {
  const { rows: teamMembers } = useTeam();
  const { rows, refresh, addRow, updateRow, deleteRow, replaceRows } = useDbCollection(
    "assignments",
    seed,
  );

  const syncBookingAssignments = useCallback(
    (bookingCode: string, details: { event_type: string; location: string }, drafts: DateAssignmentDraft[]) => {
      replaceRows((prev) => {
        const keep = prev.filter((row) => row.booking_code !== bookingCode);
        let nextId = Math.max(0, ...prev.map((row) => row.id));
        const synced = drafts.flatMap((draft) =>
          draft.member_names.map((memberName) => {
            const existing = prev.find(
              (row) =>
                row.booking_code === bookingCode &&
                row.event_date === draft.event_date &&
                row.member_name === memberName,
            );
            const patch = {
              booking_code: bookingCode,
              event_type: details.event_type,
              event_date: draft.event_date,
              member_name: memberName,
              role: roleForMember(memberName, teamMembers),
              location: locationFromVenue(details.location),
              status: draft.status,
            };
            if (existing) return { ...existing, ...patch };
            nextId += 1;
            return { id: nextId, ...patch };
          }),
        );
        return [...synced, ...keep];
      });
    },
    [replaceRows, teamMembers],
  );

  const value = useMemo(
    () => ({ rows, refresh, addRow, updateRow, deleteRow, replaceRows, syncBookingAssignments }),
    [rows, refresh, addRow, updateRow, deleteRow, replaceRows, syncBookingAssignments],
  );

  return <AssignmentsContext.Provider value={value}>{children}</AssignmentsContext.Provider>;
}

export function useAssignments() {
  const ctx = useContext(AssignmentsContext);
  if (!ctx) {
    throw new Error("useAssignments must be used within AssignmentsProvider");
  }
  return ctx;
}

export { locationFromVenue };
