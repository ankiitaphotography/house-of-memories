"use client";

import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { formatINR } from "@/lib/format";
import type { PaymentHistoryEntry } from "@/types";

interface PaymentHistoryDialogProps {
  open: boolean;
  title: string;
  entries: PaymentHistoryEntry[];
  onClose: () => void;
}

function formatWhen(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function PaymentHistoryDialog({ open, title, entries, onClose }: PaymentHistoryDialogProps) {
  const history = [...entries].sort((a, b) => b.created_at.localeCompare(a.created_at));

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" disableScrollLock disableRestoreFocus>
      <DialogTitle sx={{ fontWeight: 800 }}>{title}</DialogTitle>
      <DialogContent>
        {history.length === 0 ? (
          <Typography color="text.secondary" sx={{ py: 2 }}>
            No payment updates yet.
          </Typography>
        ) : (
          <Stack spacing={1.25} sx={{ mt: 0.5 }}>
            {history.map((entry) => (
              <Stack
                key={entry.id}
                spacing={0.25}
                sx={{ p: 1.25, borderRadius: 1.5, bgcolor: "#F8FAFC", border: "1px solid #EEF0F5" }}
              >
                <Typography sx={{ fontWeight: 800 }}>
                  Paid {formatINR(entry.new_paid)}{" "}
                  <Typography component="span" color="text.secondary" sx={{ fontWeight: 600 }}>
                    (was {formatINR(entry.previous_paid)})
                  </Typography>
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {formatWhen(entry.created_at)}
                </Typography>
              </Stack>
            ))}
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
