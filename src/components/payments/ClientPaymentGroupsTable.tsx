"use client";

import Box from "@mui/material/Box";
import Collapse from "@mui/material/Collapse";
import IconButton from "@mui/material/IconButton";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import KeyboardArrowDownRoundedIcon from "@mui/icons-material/KeyboardArrowDownRounded";
import KeyboardArrowRightRoundedIcon from "@mui/icons-material/KeyboardArrowRightRounded";
import { useEffect, useMemo, useState } from "react";
import { RowActions } from "@/components/common/RowActions";
import { StatusChip } from "@/components/common/StatusChip";
import { SurfaceCard } from "@/components/common/SurfaceCard";
import { formatDate, formatINR } from "@/lib/format";
import type { Payment, PaymentStatus } from "@/types";

interface ClientGroup {
  client_name: string;
  payments: Payment[];
  totalAmount: number;
  totalPaid: number;
  status: PaymentStatus;
}

interface ClientPaymentGroupsTableProps {
  rows: Payment[];
  eventTypes?: Record<string, string>;
  resetKey?: string | number;
  onEdit: (row: Payment) => void;
  onStatus: (row: Payment) => void;
  onHistory: (row: Payment) => void;
}

const headerCellSx = {
  fontWeight: 700,
  color: "text.secondary",
  fontSize: 12,
  letterSpacing: "0.04em",
  textTransform: "uppercase",
  bgcolor: "#F8FAFC",
  borderBottomColor: "divider",
  px: { xs: 1.5, md: 2 },
} as const;

function groupStatus(payments: Payment[]): PaymentStatus {
  if (payments.length > 0 && payments.every((row) => row.status === "Paid")) return "Paid";
  if (payments.some((row) => row.status === "Overdue")) return "Overdue";
  if (payments.some((row) => row.status === "Partial" || row.paid > 0)) return "Partial";
  return "Pending";
}

function groupByClient(rows: Payment[]): ClientGroup[] {
  const grouped = new Map<string, Payment[]>();
  for (const row of rows) {
    const list = grouped.get(row.client_name) ?? [];
    list.push(row);
    grouped.set(row.client_name, list);
  }

  return [...grouped.entries()]
    .map(([client_name, payments]) => {
      const sorted = [...payments].sort(
        (a, b) => a.due_date.localeCompare(b.due_date) || a.booking_code.localeCompare(b.booking_code),
      );
      return {
        client_name,
        payments: sorted,
        totalAmount: payments.reduce((sum, item) => sum + item.amount, 0),
        totalPaid: payments.reduce((sum, item) => sum + item.paid, 0),
        status: groupStatus(payments),
      };
    })
    .sort((a, b) => a.client_name.localeCompare(b.client_name));
}

export function ClientPaymentGroupsTable({
  rows,
  eventTypes = {},
  resetKey,
  onEdit,
  onStatus,
  onHistory,
}: ClientPaymentGroupsTableProps) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [openClient, setOpenClient] = useState<string | null>(null);
  const groups = useMemo(() => groupByClient(rows), [rows]);

  useEffect(() => {
    setPage(0);
    setOpenClient(null);
  }, [groups.length, resetKey]);

  const pageCount = Math.max(1, Math.ceil(groups.length / rowsPerPage));
  const safePage = Math.min(page, pageCount - 1);
  const pagedGroups = useMemo(
    () => groups.slice(safePage * rowsPerPage, safePage * rowsPerPage + rowsPerPage),
    [groups, safePage, rowsPerPage],
  );

  return (
    <SurfaceCard sx={{ p: 0, overflow: "hidden" }}>
      <Typography
        sx={{
          display: { xs: "block", md: "none" },
          px: 2,
          pt: 1.5,
          fontSize: 12,
          color: "text.secondary",
        }}
      >
        Swipe sideways to see all columns
      </Typography>
      <TableContainer sx={{ overflowX: "auto", maxWidth: "100%", WebkitOverflowScrolling: "touch" }}>
        <Table sx={{ minWidth: 860 }}>
          <TableHead>
            <TableRow>
              <TableCell sx={{ ...headerCellSx, width: 56 }} />
              <TableCell sx={headerCellSx}>Client</TableCell>
              <TableCell sx={headerCellSx}>Bookings</TableCell>
              <TableCell sx={headerCellSx}>Journey</TableCell>
              <TableCell sx={headerCellSx} align="right">
                Total amount
              </TableCell>
              <TableCell sx={headerCellSx} align="right">
                Collected
              </TableCell>
              <TableCell sx={headerCellSx} align="right">
                Balance
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {pagedGroups.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7}>
                  <Typography align="center" color="text.secondary" sx={{ py: 5 }}>
                    No records found
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              pagedGroups.map((group) => {
                const open = openClient === group.client_name;
                return (
                  <ClientGroupRows
                    key={group.client_name}
                    group={group}
                    eventTypes={eventTypes}
                    open={open}
                    onToggle={() => setOpenClient(open ? null : group.client_name)}
                    onEdit={onEdit}
                    onStatus={onStatus}
                    onHistory={onHistory}
                  />
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={groups.length}
        page={safePage}
        onPageChange={(_, nextPage) => setPage(nextPage)}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(event) => {
          setRowsPerPage(Number(event.target.value));
          setPage(0);
        }}
        rowsPerPageOptions={[10, 25, 50]}
        labelRowsPerPage="Clients"
        sx={{
          borderTop: "1px solid",
          borderColor: "divider",
          ".MuiTablePagination-toolbar": {
            flexWrap: "wrap",
            minHeight: 56,
            px: { xs: 1, sm: 2 },
          },
          ".MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows": {
            fontSize: { xs: 12, sm: 14 },
          },
        }}
      />
    </SurfaceCard>
  );
}

function ClientGroupRows({
  group,
  eventTypes,
  open,
  onToggle,
  onEdit,
  onStatus,
  onHistory,
}: {
  group: ClientGroup;
  eventTypes: Record<string, string>;
  open: boolean;
  onToggle: () => void;
  onEdit: (row: Payment) => void;
  onStatus: (row: Payment) => void;
  onHistory: (row: Payment) => void;
}) {
  const balance = group.totalAmount - group.totalPaid;
  return (
    <>
      <TableRow
        hover
        onClick={onToggle}
        sx={{
          cursor: "pointer",
          bgcolor: open ? "#F8FAFC" : undefined,
          "& td": { borderBottomColor: open ? "transparent" : "divider" },
        }}
      >
        <TableCell sx={{ py: 1.4, px: { xs: 1, md: 1.5 }, width: 56 }}>
          <IconButton size="small" aria-label={open ? "Collapse client" : "Expand client"}>
            {open ? <KeyboardArrowDownRoundedIcon /> : <KeyboardArrowRightRoundedIcon />}
          </IconButton>
        </TableCell>
        <TableCell sx={{ py: 1.6, px: { xs: 1.5, md: 2 } }}>
          <Typography sx={{ fontWeight: 800 }}>{group.client_name}</Typography>
          <Typography variant="caption" color="text.secondary">
            {group.payments.length} booking{group.payments.length === 1 ? "" : "s"}
          </Typography>
        </TableCell>
        <TableCell sx={{ py: 1.6, px: { xs: 1.5, md: 2 } }}>{group.payments.length}</TableCell>
        <TableCell sx={{ py: 1.6, px: { xs: 1.5, md: 2 } }}>
          <StatusChip label={group.status} />
        </TableCell>
        <TableCell sx={{ py: 1.6, px: { xs: 1.5, md: 2 } }} align="right">
          <Typography sx={{ fontWeight: 800 }}>{formatINR(group.totalAmount)}</Typography>
        </TableCell>
        <TableCell sx={{ py: 1.6, px: { xs: 1.5, md: 2 } }} align="right">
          {formatINR(group.totalPaid)}
        </TableCell>
        <TableCell sx={{ py: 1.6, px: { xs: 1.5, md: 2 } }} align="right">
          <Typography sx={{ fontWeight: 700 }}>{formatINR(balance)}</Typography>
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell colSpan={7} sx={{ py: 0, px: 0, borderBottom: open ? undefined : 0 }}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ px: { xs: 1.5, md: 2 }, pb: 2, pt: 0.5, bgcolor: "#F8FAFC" }}>
              <Table size="small" sx={{ minWidth: 800, bgcolor: "background.paper", borderRadius: 1.5 }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={headerCellSx}>Invoice</TableCell>
                    <TableCell sx={headerCellSx}>Booking</TableCell>
                    <TableCell sx={headerCellSx}>Event</TableCell>
                    <TableCell sx={headerCellSx} align="right">
                      Amount
                    </TableCell>
                    <TableCell sx={headerCellSx} align="right">
                      Collected
                    </TableCell>
                    <TableCell sx={headerCellSx}>Due</TableCell>
                    <TableCell sx={headerCellSx}>Status</TableCell>
                    <TableCell sx={headerCellSx} align="center">
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {group.payments.map((row) => (
                    <TableRow key={row.id} hover>
                      <TableCell sx={{ py: 1.25, fontWeight: 700 }}>{row.invoice_no}</TableCell>
                      <TableCell sx={{ py: 1.25, fontWeight: 700 }}>{row.booking_code}</TableCell>
                      <TableCell sx={{ py: 1.25 }}>{eventTypes[row.booking_code] || "—"}</TableCell>
                      <TableCell sx={{ py: 1.25 }} align="right">
                        <Typography sx={{ fontWeight: 700 }}>{formatINR(row.amount)}</Typography>
                      </TableCell>
                      <TableCell sx={{ py: 1.25 }} align="right">
                        {formatINR(row.paid)}
                      </TableCell>
                      <TableCell sx={{ py: 1.25 }}>{formatDate(row.due_date)}</TableCell>
                      <TableCell sx={{ py: 1.25 }}>
                        <StatusChip label={row.status} />
                      </TableCell>
                      <TableCell sx={{ py: 1.25 }} align="center">
                        <RowActions
                          onEdit={() => onEdit(row)}
                          onStatus={() => onStatus(row)}
                          onHistory={() => onHistory(row)}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell colSpan={3} sx={{ fontWeight: 800 }}>
                      Client total
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 800 }}>
                      {formatINR(group.totalAmount)}
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 800 }}>
                      {formatINR(group.totalPaid)}
                    </TableCell>
                    <TableCell colSpan={3} sx={{ fontWeight: 800 }}>
                      Balance {formatINR(balance)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
}
