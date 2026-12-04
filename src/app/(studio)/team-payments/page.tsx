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
import { TeamPaymentGroupsTable } from "@/components/payments/TeamPaymentGroupsTable";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { useTeamPayments } from "@/components/providers/TeamPaymentsProvider";
import { useTeam } from "@/components/providers/TeamProvider";
import { PAYMENT_STATUSES, num, teamPaymentFields } from "@/data/forms";
import { useStatusFilter } from "@/hooks/useStatusFilter";
import type { PaymentStatus, TeamPayment } from "@/types";

export default function TeamPaymentsPage() {
  const { notify } = useFeedback();
  const { rows: team } = useTeam();
  const { rows, refresh, updateRow } = useTeamPayments();
  const [formOpen, setFormOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [selected, setSelected] = useState<TeamPayment | null>(null);
  const current = selected ? (rows.find((row) => row.id === selected.id) ?? selected) : null;
  const roles = useMemo(
    () => Object.fromEntries(team.map((member) => [member.name, member.role])),
    [team],
  );

  const { query, setQuery, statusTab, setStatusTab, counts, visible } = useStatusFilter(
    rows,
    PAYMENT_STATUSES,
    (row) => row.status,
    (row) => `${row.payout_no} ${row.member_name} ${row.booking_code} ${row.basis} ${row.status}`,
  );

  return (
    <AnimatedPage>
      <PageHeader
        title="Team Payments"
        subtitle="Created when a team member is assigned. Open a member to update paid amounts and view history."
        onRefresh={async () => {
          await refresh();
          notify("Team payments refreshed.");
        }}
      />
      <StatusTabs value={statusTab} options={PAYMENT_STATUSES} counts={counts} onChange={setStatusTab} />
      <Box sx={{ mb: 2 }}>
        <SearchField value={query} onChange={setQuery} placeholder="Search members or bookings..." />
      </Box>
      <TeamPaymentGroupsTable
        rows={visible}
        roles={roles}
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
        title="Edit team payment"
        fields={teamPaymentFields}
        initialValues={current ?? { status: "Pending", basis: "Per day" }}
        submitLabel="Update payout"
        onClose={() => {
          setFormOpen(false);
          setSelected(null);
        }}
        onSubmit={(values) => {
          if (!current) return;
          updateRow(current.id, {
            paid: num(values.paid),
            due_date: values.due_date,
            status: values.status as PaymentStatus,
          });
          notify("Team payment updated. Dummy data only for now.");
          setFormOpen(false);
          setSelected(null);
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
            notify("Team payment status updated.");
          }
          setStatusOpen(false);
        }}
      />

      <PaymentHistoryDialog
        open={historyOpen}
        title={current ? `${current.member_name} · ${current.booking_code}` : "Payment history"}
        entries={current?.history ?? []}
        onClose={() => setHistoryOpen(false)}
      />
    </AnimatedPage>
  );
}
