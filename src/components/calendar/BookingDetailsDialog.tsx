"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import { useRouter } from "next/navigation";
import { StatusChip } from "@/components/common/StatusChip";
import { formatDate, formatDates, formatINR } from "@/lib/format";
import type { Booking } from "@/types";

interface BookingDetailsDialogProps {
  open: boolean;
  date?: string;
  bookings: Booking[];
  onClose: () => void;
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
        {label}
      </Typography>
      <Typography sx={{ fontWeight: 600 }}>{value}</Typography>
    </Box>
  );
}

export function BookingDetailsDialog({ open, date, bookings, onClose }: BookingDetailsDialogProps) {
  const router = useRouter();

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth disableScrollLock disableRestoreFocus>
      <DialogTitle sx={{ fontWeight: 800 }}>
        {date ? `Bookings on ${formatDate(date)}` : "Booking details"}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={1.75} sx={{ mt: 0.5 }}>
          {bookings.map((booking) => (
            <Box
              key={booking.id}
              sx={{
                p: 1.75,
                borderRadius: 2.5,
                border: "1px solid",
                borderColor: "divider",
                bgcolor: "#F8FAFC",
              }}
            >
              <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start", gap: 1, mb: 1.25 }}>
                <Box>
                  <Typography sx={{ fontWeight: 800 }}>{booking.booking_code}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {booking.package_name}
                  </Typography>
                </Box>
                <StatusChip label={booking.status} />
              </Stack>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.25 }}>
                <Detail label="Client" value={booking.client_name} />
                <Detail label="Event" value={booking.event_type} />
                <Detail label="Dates" value={formatDates(booking.event_dates)} />
                <Detail label="Venue" value={booking.venue} />
                <Detail label="Type" value={booking.booking_type} />
                <Detail label="Referred by" value={booking.referred_by || "—"} />
                <Detail label="Amount" value={formatINR(booking.amount)} />
              </Box>
              <Button
                variant="contained"
                startIcon={<EditRoundedIcon />}
                sx={{
                  mt: 2,
                  bgcolor: "#5B9AFF",
                  color: "#FFFFFF",
                  fontWeight: 800,
                  px: 2,
                  boxShadow: "none",
                  "&:hover": {
                    bgcolor: "#3B82F6",
                    boxShadow: "none",
                  },
                }}
                onClick={() => {
                  onClose();
                  router.push(`/bookings?edit=${booking.id}`);
                }}
              >
                Edit this booking
              </Button>
            </Box>
          ))}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
