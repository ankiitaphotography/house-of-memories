"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { DataTable } from "@/components/common/DataTable";
import { FormDialog } from "@/components/common/FormDialog";
import { PageHeader } from "@/components/common/PageHeader";
import { RowActions } from "@/components/common/RowActions";
import { SearchField } from "@/components/common/SearchField";
import { StatusChip } from "@/components/common/StatusChip";
import { StatusDialog } from "@/components/common/StatusDialog";
import { StatusTabs } from "@/components/common/StatusTabs";
import { useAssignments, type DateAssignmentDraft } from "@/components/providers/AssignmentsProvider";
import { useBookings } from "@/components/providers/BookingsProvider";
import { useCategories } from "@/components/providers/CategoriesProvider";
import { useClients } from "@/components/providers/ClientsProvider";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { usePackageOfferings } from "@/components/providers/PackageOfferingsProvider";
import { useTeam } from "@/components/providers/TeamProvider";
import { BOOKING_STATUSES, bookingNeedsAssignments, clientFields, getBookingFields, num } from "@/data/forms";
import { formatDate, formatDayMonth, formatINR, isPastDate, parseDateList } from "@/lib/format";
import type { Booking, BookingStatus, BookingType, Column } from "@/types";

const EMPTY_ASSIGNMENT_DRAFTS: DateAssignmentDraft[] = [];

function BookingsPageInner() {
  const { notify } = useFeedback();
  const { rows, refresh, addRow, updateRow, deleteRow } = useBookings();
  const { rows: assignmentRows, syncBookingAssignments } = useAssignments();
  const { names: eventTypes } = useCategories();
  const { events: packageEvents, tiers: packageTiers, addons } = usePackageOfferings();
  const { rows: clients, addRow: addClient } = useClients();
  const { rows: teamMembers } = useTeam();
  const activeAddons = useMemo(
    () => addons.filter((addon) => addon.active).sort((a, b) => a.display_order - b.display_order),
    [addons],
  );
  const addonNames = useMemo(() => activeAddons.map((addon) => addon.name), [activeAddons]);
  const searchParams = useSearchParams();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [selected, setSelected] = useState<Booking | null>(null);
  const [presetDates, setPresetDates] = useState<string[]>([]);
  const [statusTab, setStatusTab] = useState<BookingStatus | "All">("All");
  const [clientFormOpen, setClientFormOpen] = useState(false);
  const [clientDraftName, setClientDraftName] = useState("");
  const [applyValues, setApplyValues] = useState<{ token: number; values: Record<string, string> }>();

  const teamNames = useMemo(() => teamMembers.map((member) => member.name), [teamMembers]);
  const clientNames = useMemo(() => [...new Set(clients.map((client) => client.name))].sort((a, b) => a.localeCompare(b)), [clients]);
  const quickClientFields = useMemo(() => clientFields.filter((field) => field.name !== "events"), []);
  const openClientForm = useCallback((query: string) => {
    setClientDraftName(query);
    setClientFormOpen(true);
  }, []);
  const bookingFields = useMemo(
    () =>
      getBookingFields(teamNames, clientNames, {
        lockClient: Boolean(selected),
        onAddClient: openClientForm,
        eventTypes,
        addonNames,
        packageEvents,
        packageTiers,
      }),
    [
      addonNames,
      clientNames,
      eventTypes,
      openClientForm,
      packageEvents,
      packageTiers,
      selected,
      teamNames,
    ],
  );
  const formDefaults = useMemo(
    () => selected ?? { status: "Enquiry" as const, booking_type: "Own" as const, event_dates: presetDates },
    [presetDates, selected],
  );
  const clientFormValues = useMemo(() => ({ name: clientDraftName }), [clientDraftName]);
  const initialAssignments = useMemo(() => {
    if (!selected) return EMPTY_ASSIGNMENT_DRAFTS;
    return selected.event_dates.map((date) => {
      const existing = assignmentRows.filter(
        (row) => row.booking_code === selected.booking_code && row.event_date === date,
      );
      return {
        event_date: date,
        member_names: existing.map((row) => row.member_name),
        status: existing[0]?.status ?? "Scheduled",
      };
    });
  }, [assignmentRows, selected]);

  useEffect(() => {
    const editId = Number(searchParams.get("edit") ?? "");
    const shouldAdd = searchParams.get("add") === "1";
    const date = searchParams.get("date");
    if (!editId && !shouldAdd) return;

    if (editId) {
      const row = rows.find((item) => item.id === editId);
      if (row) {
        setSelected(row);
        setPresetDates([]);
        setFormOpen(true);
      }
    } else if (date && isPastDate(date)) {
      notify("Past dates cannot be booked.");
    } else {
      setSelected(null);
      setPresetDates(date ? [date] : []);
      setFormOpen(true);
    }

    router.replace("/bookings", { scroll: false });
  }, [rows, router, searchParams]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { All: rows.length };
    for (const status of BOOKING_STATUSES) {
      counts[status] = rows.filter((row) => row.status === status).length;
    }
    return counts;
  }, [rows]);

  const visible = useMemo(
    () =>
      rows.filter((row) => {
        const matchesStatus = statusTab === "All" || row.status === statusTab;
        const matchesQuery =
          `${row.booking_code} ${row.client_name} ${row.event_type} ${row.venue} ${row.status} ${row.booking_type} ${row.referred_by} ${row.event_dates.join(" ")}`
            .toLowerCase()
            .includes(query.toLowerCase());
        return matchesStatus && matchesQuery;
      }),
    [query, rows, statusTab],
  );

  const columns: Column<Booking>[] = [
    {
      id: "booking_code",
      label: "Booking",
      render: (row) => (
        <Box>
          <Typography sx={{ fontWeight: 700 }}>{row.booking_code}</Typography>
          <Typography variant="caption" color="text.secondary">
            {row.package_name}
            {row.addons?.length ? ` · ${row.addons.join(", ")}` : ""}
          </Typography>
        </Box>
      ),
    },
    { id: "client_name", label: "Client" },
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
    { id: "status", label: "Status", render: (row) => <StatusChip label={row.status} /> },
    { id: "amount", label: "Amount", align: "right", render: (row) => formatINR(row.amount) },
    {
      id: "actions",
      label: "Actions",
      align: "center",
      render: (row) => (
        <RowActions
          onEdit={() => {
            setSelected(row);
            setPresetDates([]);
            setFormOpen(true);
          }}
          onStatus={() => {
            setSelected(row);
            setStatusOpen(true);
          }}
          deleteLabel={row.booking_code}
          onDelete={() => {
            deleteRow(row.id);
            notify("Booking deleted.");
          }}
        />
      ),
    },
  ];

  return (
    <AnimatedPage>
      <PageHeader
        title="Bookings"
        subtitle="Filter by status. Exposing bookings need a team referral."
        onRefresh={async () => {
          await refresh();
          notify("Bookings refreshed.");
        }}
        action={
          <Button
            variant="contained"
            startIcon={<AddRoundedIcon />}
            onClick={() => {
              setSelected(null);
              setPresetDates([]);
              setFormOpen(true);
            }}
          >
            New booking
          </Button>
        }
      />
      <StatusTabs value={statusTab} options={BOOKING_STATUSES} counts={statusCounts} onChange={setStatusTab} />
      <Box sx={{ mb: 2 }}>
        <SearchField value={query} onChange={setQuery} placeholder="Search bookings, clients, venues..." />
      </Box>
      <DataTable
        columns={columns}
        rows={visible}
        rowKey={(row) => row.id}
        resetKey={`${statusTab}-${query}`}
      />

      <FormDialog
        open={formOpen}
        title={selected ? "Edit booking" : "New booking"}
        fields={bookingFields}
        initialValues={formDefaults}
        initialAssignments={initialAssignments}
        teamMembers={teamMembers}
        assignmentRows={assignmentRows}
        bookingCode={selected?.booking_code}
        applyValues={applyValues}
        maxWidth="md"
        submitLabel={selected ? "Update booking" : "Add booking"}
        onClose={() => {
          setFormOpen(false);
          setSelected(null);
          setPresetDates([]);
        }}
        onSubmit={(values, assignments) => {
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
          const client = clients.find((item) => item.name === values.client_name);
          const selectedAddons = (values.addons ?? "")
            .split(",")
            .map((part) => part.trim())
            .filter(Boolean);
          const patch = {
            client_name: selected?.client_name ?? values.client_name,
            client_id: selected?.client_id ?? client?.id,
            event_type: values.event_type,
            event_dates: eventDates,
            venue: values.venue,
            package_name: values.package_name,
            addons: selectedAddons,
            amount: num(values.amount),
            booking_type: bookingType,
            referred_by: bookingType === "Exposing" ? values.referred_by : "",
            status: values.status as BookingStatus,
          };
          let bookingCode = selected?.booking_code ?? "";
          if (selected) {
            updateRow(selected.id, patch);
            notify("Booking updated.");
          } else {
            addRow((id) => {
              bookingCode = `HOM-${2400 + id}`;
              return {
                id,
                booking_code: bookingCode,
                created_at: new Date().toISOString().slice(0, 10),
                ...patch,
                client_id: patch.client_id ?? id,
              };
            });
            notify("Booking added.");
          }
          if (bookingNeedsAssignments(patch.status) && assignments.length) {
            syncBookingAssignments(
              bookingCode,
              { event_type: patch.event_type, location: patch.venue },
              assignments,
            );
          }
          setFormOpen(false);
          setSelected(null);
          setPresetDates([]);
        }}
      />

      <FormDialog
        open={clientFormOpen}
        title="Add client"
        fields={quickClientFields}
        initialValues={clientFormValues}
        submitLabel="Add client"
        onClose={() => setClientFormOpen(false)}
        onSubmit={(values) => {
          const email = values.email.trim();
          const existing = clients.find((item) => item.email.toLowerCase() === email.toLowerCase());
          if (existing) {
            setApplyValues({ token: Date.now(), values: { client_name: existing.name } });
            setClientFormOpen(false);
            notify("This email already exists. That client was selected.");
            return;
          }
          addClient((id) => ({
            id,
            name: values.name,
            email,
            phone: values.phone,
            venue: values.venue,
            events: 0,
            created_at: new Date().toISOString().slice(0, 10),
          }));
          setApplyValues({ token: Date.now(), values: { client_name: values.name } });
          setClientFormOpen(false);
          notify("Client added and selected for this booking.");
        }}
      />

      <StatusDialog
        open={statusOpen}
        value={selected?.status ?? "Enquiry"}
        options={BOOKING_STATUSES}
        onClose={() => setStatusOpen(false)}
        onSave={(status) => {
          if (selected) {
            updateRow(selected.id, { status: status as BookingStatus });
            notify("Booking status updated.");
          }
          setStatusOpen(false);
        }}
      />
    </AnimatedPage>
  );
}

export default function BookingsPage() {
  return (
    <Suspense fallback={null}>
      <BookingsPageInner />
    </Suspense>
  );
}
