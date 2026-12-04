"use client";

import Box from "@mui/material/Box";
import { useMemo, useState } from "react";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { FormDialog } from "@/components/common/FormDialog";
import { PageHeader } from "@/components/common/PageHeader";
import { PaymentHistoryDialog } from "@/components/common/PaymentHistoryDialog";
import { SearchField } from "@/components/common/SearchField";
import { StatusDialog } from "@/components/common/StatusDialog";
import { StatusTabs } from "@/components/common/StatusTabs";
import { ClientPaymentGroupsTable } from "@/components/payments/ClientPaymentGroupsTable";
import { useBookings } from "@/components/providers/BookingsProvider";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { usePayments } from "@/components/providers/PaymentsProvider";
import { PAYMENT_STATUSES, num, paymentFields } from "@/data/forms";
import { useStatusFilter } from "@/hooks/useStatusFilter";
import type { Payment, PaymentStatus } from "@/types";

export default function PaymentsPage() {
  const { notify } = useFeedback();
  const { rows, refresh, updateRow } = usePayments();
  const { rows: bookings } = useBookings();
  const [formOpen, setFormOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [selected, setSelected] = useState<Payment | null>(null);
  const current = selected ? (rows.find((row) => row.id === selected.id) ?? selected) : null;
  const eventTypes = useMemo(
    () => Object.fromEntries(bookings.map((booking) => [booking.booking_code, booking.event_type])),
    [bookings],
  );
  const { query, setQuery, statusTab, setStatusTab, counts, visible } = useStatusFilter(
    rows,
    PAYMENT_STATUSES,
    (row) => row.status,
    (row) => `${row.invoice_no} ${row.client_name} ${row.booking_code} ${row.status}`,
  );

  return (
    <AnimatedPage>
      <PageHeader
        title="Clients Payments"
        subtitle="Grouped by client. Open a client to see each booking, collected amount, and payment history."
        onRefresh={async () => {
          await refresh();
          notify("Payments refreshed.");
        }}
      />
      <StatusTabs value={statusTab} options={PAYMENT_STATUSES} counts={counts} onChange={setStatusTab} />
      <Box sx={{ mb: 2 }}>
        <SearchField value={query} onChange={setQuery} placeholder="Search clients or bookings..." />
      </Box>
      <ClientPaymentGroupsTable
        rows={visible}
        eventTypes={eventTypes}
        resetKey={`${statusTab}-${query}`}
        onEdit={(row) => {
          setSelected(row);
          setFormOpen(true);
        }}
        onStatus={(row) => {
          setSelected(row);
          setStatusOpen(true);
        }}
        onHistory={(row) => {
          setSelected(row);
          setHistoryOpen(true);
        }}
      />

      <FormDialog
        open={formOpen}
        title="Edit payment"
        fields={paymentFields}
        initialValues={current ?? { status: "Pending" }}
        submitLabel="Update payment"
        onClose={() => setFormOpen(false)}
        onSubmit={(values) => {
          if (!current) return;
          updateRow(current.id, {
            paid: num(values.paid),
            due_date: values.due_date,
            status: values.status as PaymentStatus,
          });
          notify("Payment updated. Dummy data only for now.");
          setFormOpen(false);
        }}
      />

      <StatusDialog
        open={statusOpen}
        value={current?.status ?? "Pending"}
        options={PAYMENT_STATUSES}
        onClose={() => setStatusOpen(false)}
        onSave={(status) => {
          if (current) {
            updateRow(current.id, { status: status as PaymentStatus });
            notify("Payment status updated.");
          }
          setStatusOpen(false);
        }}
      />

      <PaymentHistoryDialog
        open={historyOpen}
        title={current ? `${current.invoice_no} history` : "Payment history"}
        entries={current?.history ?? []}
        onClose={() => setHistoryOpen(false)}
      />
    </AnimatedPage>
  );
}
