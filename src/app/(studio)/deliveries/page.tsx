"use client";

import Box from "@mui/material/Box";
import LinearProgress from "@mui/material/LinearProgress";
import Typography from "@mui/material/Typography";
import { useMemo, useState } from "react";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { DataTable } from "@/components/common/DataTable";
import { PageHeader } from "@/components/common/PageHeader";
import { RowActions } from "@/components/common/RowActions";
import { SearchField } from "@/components/common/SearchField";
import { StatusChip } from "@/components/common/StatusChip";
import { StatusTabs } from "@/components/common/StatusTabs";
import { DeliveryEditDialog } from "@/components/deliveries/DeliveryEditDialog";
import { useAssignments } from "@/components/providers/AssignmentsProvider";
import { useBookings } from "@/components/providers/BookingsProvider";
import { useClients } from "@/components/providers/ClientsProvider";
import { useDeliveries } from "@/components/providers/DeliveriesProvider";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { deliveryProgress } from "@/data/delivery";
import { DELIVERY_STATUSES } from "@/data/forms";
import { useStatusFilter } from "@/hooks/useStatusFilter";
import { formatDate } from "@/lib/format";
import type { Column, Delivery, DeliveryStep } from "@/types";

export default function DeliveriesPage() {
  const { notify } = useFeedback();
  const { rows, refresh, updateSteps } = useDeliveries();
  const { rows: bookings } = useBookings();
  const { rows: clients } = useClients();
  const { rows: assignments } = useAssignments();
  const [formOpen, setFormOpen] = useState(false);
  const [selected, setSelected] = useState<Delivery | null>(null);
  const current = selected ? (rows.find((row) => row.id === selected.id) ?? selected) : null;
  const { query, setQuery, statusTab, setStatusTab, counts, visible } = useStatusFilter(
    rows,
    DELIVERY_STATUSES,
    (row) => row.status,
    (row) => `${row.booking_code} ${row.client_name} ${row.items} ${row.editor} ${row.status}`,
  );

  const selectedBooking = useMemo(
    () => bookings.find((booking) => booking.booking_code === current?.booking_code),
    [bookings, current],
  );
  const selectedClient = useMemo(
    () => clients.find((client) => client.id === selectedBooking?.client_id || client.name === current?.client_name),
    [clients, current, selectedBooking],
  );
  const selectedAssignments = useMemo(
    () =>
      assignments
        .filter((row) => row.booking_code === current?.booking_code)
        .sort((a, b) => a.event_date.localeCompare(b.event_date) || a.member_name.localeCompare(b.member_name)),
    [assignments, current],
  );

  const columns: Column<Delivery>[] = [
    { id: "booking_code", label: "Booking" },
    { id: "client_name", label: "Client" },
    { id: "items", label: "Progress", render: (row) => row.items },
    {
      id: "bar",
      label: "Steps",
      render: (row) => {
        const value = deliveryProgress(row);
        return (
          <Box sx={{ minWidth: 120 }}>
            <Typography variant="caption" sx={{ fontWeight: 700 }}>
              {value}%
            </Typography>
            <LinearProgress
              variant="determinate"
              value={value}
              sx={{
                mt: 0.5,
                height: 6,
                borderRadius: 99,
                bgcolor: "#EEF2F7",
                "& .MuiLinearProgress-bar": { bgcolor: value === 100 ? "#22C55E" : "#5B9AFF", borderRadius: 99 },
              }}
            />
          </Box>
        );
      },
    },
    { id: "due_date", label: "Due", render: (row) => formatDate(row.due_date) },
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
        />
      ),
    },
  ];

  const saveSteps = (steps: DeliveryStep[]) => {
    if (!current) return;
    updateSteps(current.id, steps);
    notify("Delivery steps updated. Dummy data only for now.");
    setFormOpen(false);
  };

  return (
    <AnimatedPage>
      <PageHeader
        title="Delivery Management"
        subtitle="Created when a booking is completed. Open a row to update each delivery step."
        onRefresh={async () => {
          await refresh();
          notify("Deliveries refreshed.");
        }}
      />
      <StatusTabs value={statusTab} options={DELIVERY_STATUSES} counts={counts} onChange={setStatusTab} />
      <Box sx={{ mb: 2 }}>
        <SearchField value={query} onChange={setQuery} placeholder="Search deliveries..." />
      </Box>
      <DataTable columns={columns} rows={visible} rowKey={(row) => row.id} resetKey={`${statusTab}-${query}`} />

      <DeliveryEditDialog
        open={formOpen}
        delivery={current}
        booking={selectedBooking}
        client={selectedClient}
        assignments={selectedAssignments}
        onClose={() => setFormOpen(false)}
        onSave={saveSteps}
      />
    </AnimatedPage>
  );
}
