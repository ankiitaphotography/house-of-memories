"use client";

import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import { useEffect, useState } from "react";

interface StatusDialogProps {
  open: boolean;
  title?: string;
  value: string;
  options: string[];
  onClose: () => void;
  onSave: (status: string) => void;
}

export function StatusDialog({
  open,
  title = "Update status",
  value,
  options,
  onClose,
  onSave,
}: StatusDialogProps) {
  const [status, setStatus] = useState(value);

  useEffect(() => {
    if (open) setStatus(value);
  }, [open, value]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth disableScrollLock disableRestoreFocus>
      <DialogTitle sx={{ fontWeight: 800 }}>{title}</DialogTitle>
      <DialogContent>
        <TextField
          select
          label="Status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          fullWidth
          sx={{ mt: 1 }}
        >
          {options.map((option) => (
            <MenuItem key={option} value={option}>
              {option}
            </MenuItem>
          ))}
        </TextField>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={() => onSave(status)}>
          Update
        </Button>
      </DialogActions>
    </Dialog>
  );
}
