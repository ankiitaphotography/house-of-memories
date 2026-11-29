"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { useMemo, useState } from "react";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { DataTable } from "@/components/common/DataTable";
import { FormDialog } from "@/components/common/FormDialog";
import { PageHeader } from "@/components/common/PageHeader";
import { RowActions } from "@/components/common/RowActions";
import { SearchField } from "@/components/common/SearchField";
import { StatusChip } from "@/components/common/StatusChip";
import { StatusDialog } from "@/components/common/StatusDialog";
import { StatusTabs } from "@/components/common/StatusTabs";
import { useClients } from "@/components/providers/ClientsProvider";
import { useEnquiries } from "@/components/providers/EnquiriesProvider";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { useServices } from "@/components/providers/ServicesProvider";
import { useTeam } from "@/components/providers/TeamProvider";
import { ENQUIRY_STATUSES, getEnquiryFields, num } from "@/data/forms";
import { useStatusFilter } from "@/hooks/useStatusFilter";
import { formatDate, formatDayMonth, formatINR, isPastDate, parseDateList } from "@/lib/format";
import type { BookingType, Column, Enquiry } from "@/types";

export default function EnquiriesPage() {
  const { notify } = useFeedback();
  const { upsertFromEnquiry } = useClients();
  const { rows: packages } = useServices();
  const { rows: teamMembers } = useTeam();
  const { rows, addRow, updateRow, deleteRow } = useEnquiries();
  const [formOpen, setFormOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const teamNames = useMemo(() => teamMembers.map((member) => member.name), [teamMembers]);
  const enquiryFields = useMemo(() => getEnquiryFields(teamNames, packages), [packages, teamNames]);
  const { query, setQuery, statusTab, setStatusTab, counts, visible } = useStatusFilter(
    rows,
    ENQUIRY_STATUSES,
    (row) => row.status,
    (row) =>
      `${row.name} ${row.email} ${row.phone} ${row.event_type} ${row.venue} ${row.package_name} ${row.booking_type} ${row.referred_by} ${row.source} ${row.status} ${row.event_dates.join(" ")}`,
  );

  const columns: Column<Enquiry>[] = [
    {
      id: "name",
      label: "Client",
      render: (row) => (
        <Box>
          <Typography sx={{ fontWeight: 700 }}>{row.name}</Typography>
          <Typography variant="caption" color="text.secondary">
            {row.email}
          </Typography>
        </Box>
      ),
    },
    { id: "phone", label: "Phone" },
    { id: "event_type", label: "Event" },
    {
      id: "event_dates",
      label: "Dates",
      render: (row) =>
        row.event_dates.length ? (
          <Box sx={{ display: "flex", flexWrap: "wrap", columnGap: 0.75, rowGap: 0.5 }}>
            {row.event_dates.map((date, index) => (
              <Tooltip key={date} title={formatDate(date)} arrow>
                <Box component="span" sx={{ cursor: "default", fontWeight: 600, whiteSpace: "nowrap" }}>
                  {formatDayMonth(date)}
                  {index < row.event_dates.length - 1 ? "," : ""}
                </Box>
              </Tooltip>
            ))}
          </Box>
        ) : (
          "—"
        ),
    },
    { id: "venue", label: "Venue" },
    { id: "package_name", label: "Package" },
    {
      id: "booking_type",
      label: "Type",
      render: (row) => <StatusChip label={row.booking_type} />,
    },
    {
      id: "referred_by",
      label: "Referred by",
      render: (row) => row.referred_by || "—",
    },
    { id: "amount", label: "Amount", align: "right", render: (row) => formatINR(row.amount) },
    { id: "source", label: "Source" },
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
            notify("Enquiry deleted.");
          }}
        />
      ),
    },
  ];

  return (
    <AnimatedPage>
      <PageHeader
        title="Enquiries"
        subtitle="Client name, phone, and email are required. Saving an enquiry also adds that person as a client."
        action={
          <Button
            variant="contained"
            startIcon={<AddRoundedIcon />}
            onClick={() => {
              setSelected(null);
              setFormOpen(true);
            }}
          >
            Add enquiry
          </Button>
        }
      />
      <StatusTabs value={statusTab} options={ENQUIRY_STATUSES} counts={counts} onChange={setStatusTab} />
      <Box sx={{ mb: 2 }}>
        <SearchField value={query} onChange={setQuery} placeholder="Search enquiries..." />
      </Box>
      <DataTable columns={columns} rows={visible} rowKey={(row) => row.id} resetKey={`${statusTab}-${query}`} />

      <FormDialog
        open={formOpen}
        title={selected ? "Edit enquiry" : "Add enquiry"}
        fields={enquiryFields}
        initialValues={selected ?? { status: "New", source: "Website", booking_type: "Own" }}
        submitLabel={selected ? "Update enquiry" : "Add enquiry"}
        onClose={() => setFormOpen(false)}
        onSubmit={(values) => {
          const eventDates = parseDateList(values.event_dates);
          if (!eventDates.length) {
            notify("Add at least one event date.");
            return;
          }
          const existingDates = selected?.event_dates ?? [];
          if (eventDates.some((date) => isPastDate(date) && !existingDates.includes(date))) {
            notify("Past dates cannot be added.");
            return;
          }
          const bookingType = values.booking_type as BookingType;
          const patch = {
            name: values.name,
            email: values.email,
            phone: values.phone,
            event_type: values.event_type,
            event_dates: eventDates,
            venue: values.venue,
            package_name: values.package_name,
            amount: num(values.amount),
            booking_type: bookingType,
            referred_by: bookingType === "Exposing" ? values.referred_by : "",
            source: values.source,
            status: values.status as Enquiry["status"],
          };
          upsertFromEnquiry({
            name: patch.name,
            email: patch.email,
            phone: patch.phone,
            venue: patch.venue,
          });
          if (selected) {
            updateRow(selected.id, patch);
            notify("Enquiry updated. Client saved from this enquiry.");
          } else {
            addRow((id) => ({ id, ...patch }));
            notify("Enquiry added. Client created from this enquiry.");
          }
          setFormOpen(false);
        }}
      />

      <StatusDialog
        open={statusOpen}
        value={selected?.status ?? "New"}
        options={ENQUIRY_STATUSES}
        onClose={() => setStatusOpen(false)}
        onSave={(status) => {
          if (selected) {
            updateRow(selected.id, { status: status as Enquiry["status"] });
            notify("Enquiry status updated.");
          }
          setStatusOpen(false);
        }}
      />
    </AnimatedPage>
  );
}
