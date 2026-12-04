"use client";

import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusChip } from "@/components/common/StatusChip";
import { SurfaceCard } from "@/components/common/SurfaceCard";
import { BookingDetailsDialog } from "@/components/calendar/BookingDetailsDialog";
import { useBookings } from "@/components/providers/BookingsProvider";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { formatDate, formatDates, isPastDate } from "@/lib/format";
import type { Booking } from "@/types";

const LIVE_STATUSES = new Set(["Confirmed", "In Progress"]);

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function toDateKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function monthPrefix(year: number, month: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}`;
}

function buildMonth(year: number, month: number) {
  const first = new Date(year, month, 1);
  const startPad = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<{ day: number | null; date?: string }> = [];

  for (let i = 0; i < startPad; i += 1) cells.push({ day: null });
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({ day, date: toDateKey(year, month, day) });
  }
  while (cells.length % 7 !== 0) cells.push({ day: null });
  return cells;
}

function coversDate(booking: Booking, date: string) {
  return booking.status !== "Cancelled" && booking.event_dates.includes(date);
}

function liveOnDate(booking: Booking, date: string) {
  return LIVE_STATUSES.has(booking.status) && booking.event_dates.includes(date);
}

export default function CalendarPage() {
  const router = useRouter();
  const { notify } = useFeedback();
  const { rows, refresh } = useBookings();
  const today = useMemo(() => new Date(), []);
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [detailsDate, setDetailsDate] = useState<string | null>(null);
  const [availableDate, setAvailableDate] = useState<string | null>(null);

  const years = useMemo(() => {
    const currentYear = today.getFullYear();
    const fromBookings = rows.flatMap((row) => row.event_dates.map((date) => Number(date.slice(0, 4))));
    const min = Math.min(currentYear - 2, ...fromBookings, year);
    const max = Math.max(currentYear + 2, ...fromBookings, year);
    return Array.from({ length: max - min + 1 }, (_, index) => min + index);
  }, [rows, today, year]);

  const cells = useMemo(() => buildMonth(year, month), [year, month]);
  const prefix = monthPrefix(year, month);
  const monthBookings = rows.filter((booking) => {
    const datesInMonth = booking.event_dates.filter((date) => date.startsWith(prefix));
    if (!datesInMonth.length) return false;
    if (datesInMonth.some((date) => isPastDate(date))) {
      return LIVE_STATUSES.has(booking.status);
    }
    return booking.status !== "Cancelled";
  });
  const detailsBookings = detailsDate
    ? rows.filter((booking) =>
        isPastDate(detailsDate) ? liveOnDate(booking, detailsDate) : coversDate(booking, detailsDate),
      )
    : [];

  const shiftMonth = (delta: number) => {
    const next = new Date(year, month + delta, 1);
    setYear(next.getFullYear());
    setMonth(next.getMonth());
  };

  const openDay = (date?: string) => {
    if (!date) return;
    const liveBookings = rows.filter((booking) => liveOnDate(booking, date));
    const upcomingBookings = rows.filter((booking) => coversDate(booking, date));

    if (isPastDate(date)) {
      if (liveBookings.length) setDetailsDate(date);
      return;
    }

    if (upcomingBookings.length) {
      setDetailsDate(date);
      return;
    }

    setAvailableDate(date);
  };

  return (
    <AnimatedPage>
      <PageHeader
        title="Calendar"
        subtitle="Past dates are locked. Only Confirmed or In Progress bookings can be opened."
        onRefresh={async () => {
          await refresh();
          notify("Calendar data refreshed.");
        }}
      />

      <Stack
        direction="row"
        spacing={1.25}
        useFlexGap
        sx={{ mb: 2, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}
      >
        <Stack direction="row" spacing={2} useFlexGap sx={{ flexWrap: "wrap", alignItems: "center" }}>
          <LegendDot color="#16A34A" label="Available" />
          <LegendDot color="#DC2626" label="Booked" />
          <LegendDot color="#9CA3AF" label="Past" />
        </Stack>
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap", alignItems: "center" }}>
          <IconButton aria-label="Previous month" onClick={() => shiftMonth(-1)}>
            <ChevronLeftRoundedIcon />
          </IconButton>
          <TextField
            select
            size="small"
            label="Month"
            value={month}
            onChange={(event) => setMonth(Number(event.target.value))}
            sx={{ minWidth: 140 }}
          >
            {MONTHS.map((label, index) => (
              <MenuItem key={label} value={index}>
                {label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Year"
            value={year}
            onChange={(event) => setYear(Number(event.target.value))}
            sx={{ minWidth: 100 }}
          >
            {years.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>
          <IconButton aria-label="Next month" onClick={() => shiftMonth(1)}>
            <ChevronRightRoundedIcon />
          </IconButton>
        </Stack>
      </Stack>

      <SurfaceCard sx={{ overflowX: "auto" }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 800 }}>
          {MONTHS[month]} {year}
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
            gap: { xs: 0.6, md: 1, lg: 1.25 },
            minWidth: { xs: 0, md: 720 },
          }}
        >
          {WEEKDAYS.map((day) => (
            <Typography
              key={day}
              variant="caption"
              sx={{ fontWeight: 700, color: "text.secondary", px: { xs: 0.2, md: 1 }, fontSize: { xs: 10, md: 12 } }}
            >
              {day}
            </Typography>
          ))}
          {cells.map((cell, index) => {
            const past = Boolean(cell.date && isPastDate(cell.date));
            const dayBookings = cell.date
              ? rows.filter((booking) =>
                  past ? liveOnDate(booking, cell.date as string) : coversDate(booking, cell.date as string),
                )
              : [];
            const booked = dayBookings.length > 0;
            const clickable = Boolean(cell.day && (!past || booked));

            return (
              <Box
                key={`${cell.date ?? "empty"}-${index}`}
                role={clickable ? "button" : undefined}
                tabIndex={clickable ? 0 : undefined}
                onClick={() => {
                  if (clickable) openDay(cell.date);
                }}
                onKeyDown={(event) => {
                  if (!clickable) return;
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openDay(cell.date);
                  }
                }}
                sx={{
                  minHeight: { xs: 64, md: 96, lg: 110 },
                  minWidth: 0,
                  borderRadius: 2,
                  p: { xs: 0.6, md: 1 },
                  cursor: clickable ? "pointer" : cell.day ? "not-allowed" : "default",
                  bgcolor: !cell.day ? "transparent" : booked ? "#FEF2F2" : past ? "#F3F4F6" : "#F0FDF4",
                  border: cell.day
                    ? booked
                      ? "1px solid #FECACA"
                      : past
                        ? "1px solid #E5E7EB"
                        : "1px solid #BBF7D0"
                    : "1px solid transparent",
                  opacity: past && !booked ? 0.7 : 1,
                  transition: "box-shadow 160ms ease, transform 160ms ease",
                  "&:hover": clickable
                    ? {
                        boxShadow: "0 8px 18px rgba(15,23,42,0.08)",
                        transform: "translateY(-1px)",
                      }
                    : undefined,
                }}
              >
                {cell.day ? (
                  <>
                    <Typography
                      sx={{
                        fontWeight: 800,
                        fontSize: { xs: 12, md: 13 },
                        mb: 0.6,
                        color: booked ? "#DC2626" : past ? "#6B7280" : "#15803D",
                      }}
                    >
                      {cell.day}
                    </Typography>
                    <Stack spacing={0.5} sx={{ display: { xs: "none", md: "flex" } }}>
                      {dayBookings.map((booking) => (
                        <Box
                          key={booking.id}
                          sx={{
                            px: 0.8,
                            py: 0.5,
                            borderRadius: 1.5,
                            bgcolor: "white",
                            border: "1px solid #FECACA",
                            minWidth: 0,
                          }}
                        >
                          <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#B91C1C" }} noWrap>
                            {booking.event_type}
                          </Typography>
                          <Typography sx={{ fontSize: 10, color: "text.secondary" }} noWrap>
                            {booking.client_name}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  </>
                ) : null}
              </Box>
            );
          })}
        </Box>
      </SurfaceCard>

      <Box sx={{ display: { xs: "block", md: "none" }, mt: 2 }}>
        <Typography sx={{ fontWeight: 800, mb: 1.25 }}>Booked shoots</Typography>
        <Stack spacing={1.25}>
          {monthBookings.length ? (
            monthBookings.map((booking) => (
              <SurfaceCard
                key={booking.id}
                onClick={() => setDetailsDate(booking.event_dates.find((date) => date.startsWith(prefix)) ?? booking.event_dates[0])}
                sx={{ p: 1.75, bgcolor: "#FEF2F2", cursor: "pointer" }}
              >
                <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start", gap: 1 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 800 }}>{booking.event_type}</Typography>
                    <Typography color="text.secondary" sx={{ fontSize: 13 }} noWrap>
                      {booking.client_name} · {booking.venue}
                    </Typography>
                    <Typography sx={{ fontSize: 12, mt: 0.4, color: "#DC2626", fontWeight: 700 }}>
                      {formatDates(booking.event_dates)}
                    </Typography>
                  </Box>
                  <StatusChip label={booking.status} />
                </Stack>
              </SurfaceCard>
            ))
          ) : (
            <Typography color="text.secondary">No bookings in this month.</Typography>
          )}
        </Stack>
      </Box>

      <BookingDetailsDialog
        open={Boolean(detailsDate)}
        date={detailsDate ?? undefined}
        bookings={detailsBookings}
        onClose={() => setDetailsDate(null)}
      />
      <ConfirmDialog
        open={Boolean(availableDate)}
        title="Create booking?"
        message={
          availableDate
            ? `This date is available. Create a new booking for ${formatDate(availableDate)}?`
            : ""
        }
        confirmLabel="Create booking"
        confirmColor="primary"
        onCancel={() => setAvailableDate(null)}
        onConfirm={() => {
          if (!availableDate || isPastDate(availableDate)) {
            setAvailableDate(null);
            return;
          }
          const date = availableDate;
          setAvailableDate(null);
          router.push(`/bookings?add=1&date=${date}`);
        }}
      />
    </AnimatedPage>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
      <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: color }} />
      <Typography sx={{ fontSize: 13, color: "text.secondary" }}>{label}</Typography>
    </Stack>
  );
}
