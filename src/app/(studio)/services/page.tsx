"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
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
import { useServices } from "@/components/providers/ServicesProvider";
import { ACTIVE_STATUSES, num, serviceFields } from "@/data/forms";
import { useStatusFilter } from "@/hooks/useStatusFilter";
import { formatINR } from "@/lib/format";
import type { Column, ServicePackage } from "@/types";

export default function ServicesPage() {
  const { notify } = useFeedback();
  const { rows, addRow, updateRow, deleteRow } = useServices();
  const [formOpen, setFormOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [selected, setSelected] = useState<ServicePackage | null>(null);
  const { query, setQuery, statusTab, setStatusTab, counts, visible } = useStatusFilter(
    rows,
    ACTIVE_STATUSES,
    (row) => (row.active ? "Active" : "Inactive"),
    (row) => `${row.name} ${row.category} ${row.event_type}`,
  );

  const columns: Column<ServicePackage>[] = [
    { id: "name", label: "Name" },
    { id: "category", label: "Type", render: (row) => <StatusChip label={row.category} /> },
    { id: "event_type", label: "Event type" },
    { id: "duration", label: "Duration" },
    { id: "price", label: "Price", align: "right", render: (row) => formatINR(row.price) },
    { id: "bookings", label: "Bookings", align: "center" },
    {
      id: "active",
      label: "Status",
      render: (row) => <StatusChip label={row.active ? "Active" : "Inactive"} />,
    },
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
            notify("Package deleted.");
          }}
        />
      ),
    },
  ];

  return (
    <AnimatedPage>
      <PageHeader
        title="Services & Packages"
        subtitle="Offerings the studio can sell — dummy catalog for design review."
        action={
          <Button
            variant="contained"
            startIcon={<AddRoundedIcon />}
            onClick={() => {
              setSelected(null);
              setFormOpen(true);
            }}
          >
            Add package
          </Button>
        }
      />
      <StatusTabs value={statusTab} options={ACTIVE_STATUSES} counts={counts} onChange={setStatusTab} />
      <Box sx={{ mb: 2 }}>
        <SearchField value={query} onChange={setQuery} placeholder="Search services or packages..." />
      </Box>
      <DataTable columns={columns} rows={visible} rowKey={(row) => row.id} resetKey={`${statusTab}-${query}`} />

      <FormDialog
        open={formOpen}
        title={selected ? "Edit package" : "Add package"}
        fields={serviceFields}
        initialValues={
          selected
            ? { ...selected, active: selected.active ? "Active" : "Inactive" }
            : { category: "Package", active: "Active" }
        }
        submitLabel={selected ? "Update package" : "Add package"}
        onClose={() => setFormOpen(false)}
        onSubmit={(values) => {
          const patch = {
            name: values.name,
            category: values.category as ServicePackage["category"],
            event_type: values.event_type,
            duration: values.duration,
            price: num(values.price),
            active: values.active === "Active",
          };
          if (selected) {
            updateRow(selected.id, patch);
            notify("Package updated. Dummy data only for now.");
          } else {
            addRow((id) => ({ id, bookings: 0, ...patch }));
            notify("Package added. Dummy data only for now.");
          }
          setFormOpen(false);
        }}
      />

      <StatusDialog
        open={statusOpen}
        value={selected?.active ? "Active" : "Inactive"}
        options={ACTIVE_STATUSES}
        onClose={() => setStatusOpen(false)}
        onSave={(status) => {
          if (selected) {
            updateRow(selected.id, { active: status === "Active" });
            notify("Package status updated.");
          }
          setStatusOpen(false);
        }}
      />
    </AnimatedPage>
  );
}
