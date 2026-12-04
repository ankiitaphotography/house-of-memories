"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { useMemo, useState } from "react";
import { AssignmentGroupsTable } from "@/components/assignments/AssignmentGroupsTable";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { FormDialog } from "@/components/common/FormDialog";
import { PageHeader } from "@/components/common/PageHeader";
import { SearchField } from "@/components/common/SearchField";
import { StatusDialog } from "@/components/common/StatusDialog";
import { StatusTabs } from "@/components/common/StatusTabs";
import { isMemberBusyOnDate, useAssignments } from "@/components/providers/AssignmentsProvider";
import { useBookings } from "@/components/providers/BookingsProvider";
import { useCategories } from "@/components/providers/CategoriesProvider";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { usePackageOfferings } from "@/components/providers/PackageOfferingsProvider";
import { useTeam } from "@/components/providers/TeamProvider";
import { ASSIGNMENT_STATUSES, getAssignmentFields } from "@/data/forms";
import { useStatusFilter } from "@/hooks/useStatusFilter";
import { teamChargeForAssignment } from "@/lib/charges";
import type { Assignment } from "@/types";

export default function AssignmentsPage() {
  const { notify } = useFeedback();
  const { rows, refresh, addRow, updateRow, deleteRow } = useAssignments();
  const { rows: bookings } = useBookings();
  const { events: packageEvents, tiers: packageTiers } = usePackageOfferings();
  const { names: eventTypes } = useCategories();
  const { rows: team } = useTeam();
  const assignmentFields = useMemo(
    () => getAssignmentFields(team.map((member) => member.name), eventTypes),
    [eventTypes, team],
  );
  const [formOpen, setFormOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [selected, setSelected] = useState<Assignment | null>(null);
  const { query, setQuery, statusTab, setStatusTab, counts, visible } = useStatusFilter(
    rows,
    ASSIGNMENT_STATUSES,
    (row) => row.status,
    (row) => `${row.booking_code} ${row.member_name} ${row.event_type} ${row.location} ${row.status}`,
  );

  return (
    <AnimatedPage>
      <PageHeader
        title="Team Assignments"
        subtitle="Day-based website packages pay per day. Hour/minute durations pay per hour."
        onRefresh={async () => {
          await refresh();
          notify("Assignments refreshed.");
        }}
        action={
          <Button
            variant="contained"
            startIcon={<AddRoundedIcon />}
            onClick={() => {
              setSelected(null);
              setFormOpen(true);
            }}
          >
            Assign team
          </Button>
        }
      />
      <StatusTabs value={statusTab} options={ASSIGNMENT_STATUSES} counts={counts} onChange={setStatusTab} />
      <Box sx={{ mb: 2 }}>
        <SearchField value={query} onChange={setQuery} placeholder="Search bookings or members..." />
      </Box>
      <AssignmentGroupsTable
        rows={visible}
        resetKey={`${statusTab}-${query}`}
        chargeFor={(row) => teamChargeForAssignment(row, bookings, packageEvents, packageTiers, team)}
        onEdit={(row) => {
          setSelected(row);
          setFormOpen(true);
        }}
        onStatus={(row) => {
          setSelected(row);
          setStatusOpen(true);
        }}
        onDelete={(row) => {
          deleteRow(row.id);
          notify("Assignment deleted.");
        }}
      />

      <FormDialog
        open={formOpen}
        title={selected ? "Edit assignment" : "Assign team"}
        fields={assignmentFields}
        initialValues={selected ?? { status: "Scheduled" }}
        submitLabel={selected ? "Update assignment" : "Assign"}
        onClose={() => setFormOpen(false)}
        onSubmit={(values) => {
          if (isMemberBusyOnDate(rows, values.member_name, values.event_date, values.booking_code)) {
            notify("This team member is already assigned to another booking on that date.");
            return;
          }
          const patch = {
            booking_code: values.booking_code,
            event_type: values.event_type,
            event_date: values.event_date,
            member_name: values.member_name,
            role: values.role,
            location: values.location,
            status: values.status as Assignment["status"],
          };
          if (selected) {
            updateRow(selected.id, patch);
            notify("Assignment updated. Dummy data only for now.");
          } else {
            addRow((id) => ({ id, ...patch }));
            notify("Assignment added. Dummy data only for now.");
          }
          setFormOpen(false);
        }}
      />

      <StatusDialog
        open={statusOpen}
        value={selected?.status ?? "Scheduled"}
        options={ASSIGNMENT_STATUSES}
        onClose={() => setStatusOpen(false)}
        onSave={(status) => {
          if (selected) {
            updateRow(selected.id, { status: status as Assignment["status"] });
            notify("Assignment status updated.");
          }
          setStatusOpen(false);
        }}
      />
    </AnimatedPage>
  );
}
