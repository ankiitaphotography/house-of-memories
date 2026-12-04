"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { useState } from "react";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { DataTable } from "@/components/common/DataTable";
import { FormDialog } from "@/components/common/FormDialog";
import { PageHeader } from "@/components/common/PageHeader";
import { RowActions } from "@/components/common/RowActions";
import { SearchField } from "@/components/common/SearchField";
import { StatusChip } from "@/components/common/StatusChip";
import { StatusDialog } from "@/components/common/StatusDialog";
import { StatusTabs } from "@/components/common/StatusTabs";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { useTeam } from "@/components/providers/TeamProvider";
import { TEAM_STATUSES, num, teamFields } from "@/data/forms";
import { useStatusFilter } from "@/hooks/useStatusFilter";
import { formatINR } from "@/lib/format";
import type { Column, TeamMember, UserRole } from "@/types";

export default function TeamPage() {
  const { notify } = useFeedback();
  const { rows, refresh, addRow, updateRow, deleteRow } = useTeam();
  const [formOpen, setFormOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [selected, setSelected] = useState<TeamMember | null>(null);
  const { query, setQuery, statusTab, setStatusTab, counts, visible } = useStatusFilter(
    rows,
    TEAM_STATUSES,
    (row) => row.status,
    (row) => `${row.name} ${row.role} ${row.email} ${row.status}`,
  );

  const columns: Column<TeamMember>[] = [
    {
      id: "name",
      label: "Member",
      render: (row) => (
        <Box>
          <Typography sx={{ fontWeight: 700 }}>{row.name}</Typography>
          <Typography variant="caption" color="text.secondary">
            {row.email}
          </Typography>
        </Box>
      ),
    },
    { id: "role", label: "Role" },
    { id: "phone", label: "Phone" },
    { id: "per_day_charge", label: "Per day", align: "right", render: (row) => formatINR(row.per_day_charge) },
    { id: "per_hour_charge", label: "Per hour", align: "right", render: (row) => formatINR(row.per_hour_charge) },
    { id: "assignments", label: "Assignments", align: "center" },
    { id: "status", label: "Status", render: (row) => <StatusChip label={row.status} /> },
    {
      id: "actions",
      label: "Actions",
      align: "center",
      render: (row) => (
        <RowActions
          onEdit={() => {
            setSelected(row);
            setFormOpen(true);
          }}
          onStatus={() => {
            setSelected(row);
            setStatusOpen(true);
          }}
          deleteLabel={row.name}
          onDelete={() => {
            deleteRow(row.id);
            notify("Team member deleted.");
          }}
        />
      ),
    },
  ];

  return (
    <AnimatedPage>
      <PageHeader
        title="Team Management"
        subtitle="Per-day rates apply to day packages. Per-hour rates apply when the package duration is hours/minutes."
        onRefresh={async () => {
          await refresh();
          notify("Team refreshed.");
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
            Add member
          </Button>
        }
      />
      <StatusTabs value={statusTab} options={TEAM_STATUSES} counts={counts} onChange={setStatusTab} />
      <Box sx={{ mb: 2 }}>
        <SearchField value={query} onChange={setQuery} placeholder="Search team..." />
      </Box>
      <DataTable columns={columns} rows={visible} rowKey={(row) => row.id} resetKey={`${statusTab}-${query}`} />

      <FormDialog
        open={formOpen}
        title={selected ? "Edit member" : "Add member"}
        fields={teamFields}
        initialValues={selected ?? { role: "Photographer", status: "Available" }}
        submitLabel={selected ? "Update member" : "Add member"}
        onClose={() => setFormOpen(false)}
        onSubmit={(values) => {
          const patch = {
            name: values.name,
            role: values.role as UserRole,
            email: values.email,
            phone: values.phone,
            per_day_charge: num(values.per_day_charge),
            per_hour_charge: num(values.per_hour_charge),
            status: values.status as TeamMember["status"],
          };
          if (selected) {
            updateRow(selected.id, patch);
            notify("Team member updated. Dummy data only for now.");
          } else {
            addRow((id) => ({ id, assignments: 0, ...patch }));
            notify("Team member added. Dummy data only for now.");
          }
          setFormOpen(false);
        }}
      />

      <StatusDialog
        open={statusOpen}
        value={selected?.status ?? "Available"}
        options={TEAM_STATUSES}
        onClose={() => setStatusOpen(false)}
        onSave={(status) => {
          if (selected) {
            updateRow(selected.id, { status: status as TeamMember["status"] });
            notify("Member status updated.");
          }
          setStatusOpen(false);
        }}
      />
    </AnimatedPage>
  );
}
