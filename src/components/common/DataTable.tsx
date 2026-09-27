"use client";

import Box from "@mui/material/Box";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { useEffect, useMemo, useState } from "react";
import { SurfaceCard } from "@/components/common/SurfaceCard";
import type { Column } from "@/types";

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  emptyText?: string;
  resetKey?: string | number;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  emptyText = "No records found",
  resetKey,
}: DataTableProps<T>) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    setPage(0);
  }, [resetKey, rows.length]);

  const pageCount = Math.max(1, Math.ceil(rows.length / rowsPerPage));
  const safePage = Math.min(page, pageCount - 1);
  const pagedRows = useMemo(
    () => rows.slice(safePage * rowsPerPage, safePage * rowsPerPage + rowsPerPage),
    [rows, safePage, rowsPerPage],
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
              {columns.map((column) => (
                <TableCell
                  key={column.id}
                  align={column.align}
                  sx={{
                    fontWeight: 700,
                    color: "text.secondary",
                    fontSize: 12,
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    bgcolor: "#F8FAFC",
                    width: column.width,
                    borderBottomColor: "divider",
                    px: { xs: 1.5, md: 2 },
                  }}
                >
                  {column.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {pagedRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length}>
                  <Typography align="center" color="text.secondary" sx={{ py: 5 }}>
                    {emptyText}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              pagedRows.map((row) => (
                <TableRow
                  key={rowKey(row)}
                  hover
                  sx={{
                    "&:last-child td": { border: 0 },
                    transition: "background-color 200ms ease",
                  }}
                >
                  {columns.map((column) => (
                    <TableCell key={column.id} align={column.align} sx={{ py: 1.6, px: { xs: 1.5, md: 2 } }}>
                      {column.render ? (
                        column.render(row)
                      ) : (
                        <Box>{String((row as Record<string, unknown>)[column.id] ?? "")}</Box>
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={rows.length}
        page={safePage}
        onPageChange={(_, nextPage) => setPage(nextPage)}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(event) => {
          setRowsPerPage(Number(event.target.value));
          setPage(0);
        }}
        rowsPerPageOptions={[10, 25, 50]}
        labelRowsPerPage="Rows"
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
