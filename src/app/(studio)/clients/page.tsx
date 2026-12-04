"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { useMemo, useState } from "react";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { DataTable } from "@/components/common/DataTable";
import { FormDialog } from "@/components/common/FormDialog";
import { PageHeader } from "@/components/common/PageHeader";
import { RowActions } from "@/components/common/RowActions";
import { SearchField } from "@/components/common/SearchField";
import { useClients } from "@/components/providers/ClientsProvider";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { clientFields, num } from "@/data/forms";
import { formatDate } from "@/lib/format";
import type { Client, Column } from "@/types";

export default function ClientsPage() {
  const { notify } = useFeedback();
  const { rows, refresh, addRow, updateRow, deleteRow } = useClients();
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [selected, setSelected] = useState<Client | null>(null);

  const visible = useMemo(
    () =>
      rows.filter((row) =>
        `${row.name} ${row.email} ${row.phone} ${row.venue}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [query, rows],
  );

  const columns: Column<Client>[] = [
    { id: "name", label: "Client" },
    { id: "email", label: "Email" },
    { id: "phone", label: "Phone" },
    { id: "venue", label: "Venue" },
    { id: "events", label: "Events", align: "center" },
    { id: "created_at", label: "Joined", render: (row) => formatDate(row.created_at) },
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
          deleteLabel={row.name}
          onDelete={() => {
            deleteRow(row.id);
            notify("Client deleted.");
          }}
        />
      ),
    },
  ];

  return (
    <AnimatedPage>
      <PageHeader
        title="Clients Management"
        subtitle="Client directory dummy data — ready to map to a MySQL clients table."
        onRefresh={async () => {
          await refresh();
          notify("Clients refreshed.");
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
            Add client
          </Button>
        }
      />
      <Box sx={{ mb: 2 }}>
        <SearchField value={query} onChange={setQuery} placeholder="Search clients..." />
      </Box>
      <DataTable columns={columns} rows={visible} rowKey={(row) => row.id} resetKey={query} />

      <FormDialog
        open={formOpen}
        title={selected ? "Edit client" : "Add client"}
        fields={clientFields}
        initialValues={selected ?? undefined}
        submitLabel={selected ? "Update client" : "Add client"}
        onClose={() => setFormOpen(false)}
        onSubmit={(values) => {
          const patch = {
            name: values.name,
            email: values.email,
            phone: values.phone,
            venue: values.venue,
            events: num(values.events),
          };
          if (selected) {
            updateRow(selected.id, patch);
            notify("Client updated. Dummy data only for now.");
          } else {
            addRow((id) => ({
              id,
              created_at: new Date().toISOString().slice(0, 10),
              ...patch,
            }));
            notify("Client added. Dummy data only for now.");
          }
          setFormOpen(false);
        }}
      />
    </AnimatedPage>
  );
}
