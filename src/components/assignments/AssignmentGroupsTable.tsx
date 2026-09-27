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
import { formatDate, formatDayMonth, formatINR } from "@/lib/format";
import type { TeamCharge } from "@/lib/charges";
import type { Assignment } from "@/types";

interface AssignmentGroup {
  booking_code: string;
  event_type: string;
  location: string;
  dates: string[];
  members: string[];
  assignments: Assignment[];
}

interface AssignmentGroupsTableProps {
  rows: Assignment[];
  resetKey?: string | number;
  chargeFor?: (row: Assignment) => TeamCharge;
  onEdit: (row: Assignment) => void;
  onStatus: (row: Assignment) => void;
  onDelete: (row: Assignment) => void;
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

function groupAssignments(rows: Assignment[]): AssignmentGroup[] {
  const grouped = new Map<string, Assignment[]>();
  for (const row of rows) {
    const list = grouped.get(row.booking_code) ?? [];
    list.push(row);
    grouped.set(row.booking_code, list);
  }

  return [...grouped.entries()].map(([booking_code, assignments]) => {
    const dates = [...new Set(assignments.map((item) => item.event_date))].sort();
    const members = [...new Set(assignments.map((item) => item.member_name))];
    const locations = [...new Set(assignments.map((item) => item.location))];
    return {
      booking_code,
      event_type: assignments[0]?.event_type ?? "",
      location: locations.join(", "),
      dates,
      members,
      assignments: [...assignments].sort(
        (a, b) => a.event_date.localeCompare(b.event_date) || a.member_name.localeCompare(b.member_name),
      ),
    };
  });
}

export function AssignmentGroupsTable({
  rows,
  resetKey,
  chargeFor,
  onEdit,
  onStatus,
  onDelete,
}: AssignmentGroupsTableProps) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [openBooking, setOpenBooking] = useState<string | null>(null);

  const groups = useMemo(() => groupAssignments(rows), [rows]);

  useEffect(() => {
    setPage(0);
    setOpenBooking(null);
  }, [resetKey, groups.length]);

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
              <TableCell sx={headerCellSx}>Booking</TableCell>
              <TableCell sx={headerCellSx}>Event</TableCell>
              <TableCell sx={headerCellSx}>Dates</TableCell>
              <TableCell sx={headerCellSx}>Assigned</TableCell>
              <TableCell sx={headerCellSx}>Location</TableCell>
              <TableCell sx={headerCellSx} align="right">
                Team pay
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
                const open = openBooking === group.booking_code;
                return (
                  <BookingGroupRows
                    key={group.booking_code}
                    group={group}
                    open={open}
                    onToggle={() => setOpenBooking(open ? null : group.booking_code)}
                    chargeFor={chargeFor}
                    onEdit={onEdit}
                    onStatus={onStatus}
                    onDelete={onDelete}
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
        labelRowsPerPage="Bookings"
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

function BookingGroupRows({
  group,
  open,
  onToggle,
  chargeFor,
  onEdit,
  onStatus,
  onDelete,
}: {
  group: AssignmentGroup;
  open: boolean;
  onToggle: () => void;
  chargeFor?: (row: Assignment) => TeamCharge;
  onEdit: (row: Assignment) => void;
  onStatus: (row: Assignment) => void;
  onDelete: (row: Assignment) => void;
}) {
  const charges = group.assignments.map((row) => chargeFor?.(row));
  const teamPay = charges.reduce((sum, item) => sum + (item?.amount ?? 0), 0);
  const basis = charges.find((item) => item)?.basis;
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
          <IconButton size="small" aria-label={open ? "Collapse booking" : "Expand booking"}>
            {open ? <KeyboardArrowDownRoundedIcon /> : <KeyboardArrowRightRoundedIcon />}
          </IconButton>
        </TableCell>
        <TableCell sx={{ py: 1.6, px: { xs: 1.5, md: 2 } }}>
          <Typography sx={{ fontWeight: 800 }}>{group.booking_code}</Typography>
          <Typography variant="caption" color="text.secondary">
            {group.assignments.length} assignment{group.assignments.length === 1 ? "" : "s"}
          </Typography>
        </TableCell>
        <TableCell sx={{ py: 1.6, px: { xs: 1.5, md: 2 } }}>{group.event_type}</TableCell>
        <TableCell sx={{ py: 1.6, px: { xs: 1.5, md: 2 } }}>
          {group.dates.map((date) => formatDayMonth(date)).join(", ")}
        </TableCell>
        <TableCell sx={{ py: 1.6, px: { xs: 1.5, md: 2 } }}>
          {group.members.length} member{group.members.length === 1 ? "" : "s"}
        </TableCell>
        <TableCell sx={{ py: 1.6, px: { xs: 1.5, md: 2 } }}>{group.location || "—"}</TableCell>
        <TableCell sx={{ py: 1.6, px: { xs: 1.5, md: 2 } }} align="right">
          <Typography sx={{ fontWeight: 700 }}>{chargeFor ? formatINR(teamPay) : "—"}</Typography>
          {basis ? (
            <Typography variant="caption" color="text.secondary">
              {basis}
            </Typography>
          ) : null}
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell colSpan={7} sx={{ py: 0, px: 0, borderBottom: open ? undefined : 0 }}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ px: { xs: 1.5, md: 2 }, pb: 2, pt: 0.5, bgcolor: "#F8FAFC" }}>
              <Table size="small" sx={{ minWidth: 720, bgcolor: "background.paper", borderRadius: 1.5 }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={headerCellSx}>Date</TableCell>
                    <TableCell sx={headerCellSx}>Assigned to</TableCell>
                    <TableCell sx={headerCellSx}>Role</TableCell>
                    <TableCell sx={headerCellSx}>Location</TableCell>
                    <TableCell sx={headerCellSx}>Pay basis</TableCell>
                    <TableCell sx={headerCellSx} align="right">
                      Pay
                    </TableCell>
                    <TableCell sx={headerCellSx}>Status</TableCell>
                    <TableCell sx={headerCellSx} align="center">
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {group.assignments.map((row) => {
                    const charge = chargeFor?.(row);
                    return (
                    <TableRow key={row.id} hover>
                      <TableCell sx={{ py: 1.25 }}>{formatDate(row.event_date)}</TableCell>
                      <TableCell sx={{ py: 1.25, fontWeight: 600 }}>{row.member_name}</TableCell>
                      <TableCell sx={{ py: 1.25 }}>{row.role}</TableCell>
                      <TableCell sx={{ py: 1.25 }}>{row.location}</TableCell>
                      <TableCell sx={{ py: 1.25 }}>
                        {charge ? (
                          <Box>
                            <StatusChip label={charge.basis} />
                            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                              {charge.rateLabel}
                            </Typography>
                          </Box>
                        ) : (
                          "—"
                        )}
                      </TableCell>
                      <TableCell sx={{ py: 1.25 }} align="right">
                        {charge ? formatINR(charge.amount) : "—"}
                      </TableCell>
                      <TableCell sx={{ py: 1.25 }}>
                        <StatusChip label={row.status} />
                      </TableCell>
                      <TableCell sx={{ py: 1.25 }} align="center">
                        <RowActions
                          onEdit={() => onEdit(row)}
                          onStatus={() => onStatus(row)}
                          deleteLabel={`${row.booking_code} · ${row.member_name}`}
                          onDelete={() => onDelete(row)}
                        />
                      </TableCell>
                    </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
}
