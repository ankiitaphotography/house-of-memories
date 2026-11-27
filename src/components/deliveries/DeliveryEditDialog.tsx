"use client";

import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import PhotoCameraRoundedIcon from "@mui/icons-material/PhotoCameraRounded";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormLabel from "@mui/material/FormLabel";
import LinearProgress from "@mui/material/LinearProgress";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { useEffect, useMemo, useState } from "react";
import { StatusChip } from "@/components/common/StatusChip";
import { SurfaceCard } from "@/components/common/SurfaceCard";
import {
  DATA_RECEIVED_STEP_ID,
  DELIVERY_RECEIPT_STATUSES,
  DELIVERY_STEPS,
  DELIVERY_STEP_STATUSES,
  dataReceivedStatusFromReceipts,
  isStepDone,
  isStepUnlocked,
  receiptProgress,
  stepProgress,
  syncDataReceivedReceipts,
} from "@/data/delivery";
import { formatDate, formatDates } from "@/lib/format";
import { getStatusTone } from "@/lib/statusTones";
import type {
  Assignment,
  Booking,
  Client,
  Delivery,
  DeliveryReceiptStatus,
  DeliveryStep,
  DeliveryStepStatus,
} from "@/types";

interface DeliveryEditDialogProps {
  open: boolean;
  delivery: Delivery | null;
  booking?: Booking;
  client?: Client;
  assignments?: Assignment[];
  onClose: () => void;
  onSave: (steps: DeliveryStep[]) => void;
}

const coverByEvent: Record<string, string> = {
  Wedding: "linear-gradient(135deg, #1C2740, #5B9AFF)",
  "Pre-Wedding": "linear-gradient(135deg, #7C3AED, #F59E0B)",
  Maternity: "linear-gradient(135deg, #EC4899, #F9A8D4)",
  Birthday: "linear-gradient(135deg, #F97316, #FDE68A)",
  Corporate: "linear-gradient(135deg, #0B1220, #64748B)",
  "Baby Shoot": "linear-gradient(135deg, #F59E0B, #FDE68A)",
};

function StatusRadios({
  label,
  value,
  options,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly string[];
  disabled?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <FormControl disabled={disabled} sx={{ width: { xs: "100%", md: "auto" }, minWidth: { md: 220 } }}>
      {label ? (
        <FormLabel sx={{ fontSize: 12, fontWeight: 700, mb: 0.5, color: "text.secondary" }}>{label}</FormLabel>
      ) : null}
      <RadioGroup
        row
        value={value}
        onChange={(event) => onChange(event.target.value)}
        sx={{
          gap: { xs: 0.25, md: 0.5 },
          flexWrap: "wrap",
          "& .MuiFormControlLabel-root": { mr: 1.25, ml: 0 },
          "& .MuiFormControlLabel-label": { fontSize: 13, fontWeight: 600 },
        }}
      >
        {options.map((option) => (
          <FormControlLabel key={option} value={option} control={<Radio size="small" />} label={option} />
        ))}
      </RadioGroup>
    </FormControl>
  );
}

export function DeliveryEditDialog({
  open,
  delivery,
  booking,
  client,
  assignments = [],
  onClose,
  onSave,
}: DeliveryEditDialogProps) {
  const [steps, setSteps] = useState<DeliveryStep[]>([]);
  const [receiptsOpen, setReceiptsOpen] = useState(true);
  const assignmentIds = useMemo(() => assignments.map((row) => row.id), [assignments]);

  useEffect(() => {
    if (!open || !delivery) return;
    setSteps(syncDataReceivedReceipts(delivery.steps, assignmentIds));
    setReceiptsOpen(true);
  }, [assignmentIds, delivery, open]);

  const currentIndex = useMemo(() => steps.findIndex((step) => !isStepDone(step.status)), [steps]);

  const applyStepStatus = (id: string, status: DeliveryStepStatus, receipts?: DeliveryStep["receipts"]) => {
    setSteps((current) => {
      const index = current.findIndex((step) => step.id === id);
      if (index === -1 || !isStepUnlocked(current, index)) return current;
      return current.map((step, stepIndex) => {
        if (stepIndex === index) return { ...step, status, receipts: receipts ?? step.receipts };
        if (stepIndex > index && !isStepDone(status)) return { ...step, status: "Pending" };
        return step;
      });
    });
  };

  const setStepStatus = (id: string, status: DeliveryStepStatus) => {
    applyStepStatus(id, status);
  };

  const setReceiptStatus = (assignmentId: number, status: DeliveryReceiptStatus) => {
    setSteps((current) => {
      const index = current.findIndex((step) => step.id === DATA_RECEIVED_STEP_ID);
      if (index === -1 || !isStepUnlocked(current, index)) return current;
      const receipts = (current[index].receipts ?? []).map((item) =>
        item.assignment_id === assignmentId ? { ...item, status } : item,
      );
      const nextStatus = dataReceivedStatusFromReceipts(receipts);
      return current.map((step, stepIndex) => {
        if (stepIndex === index) return { ...step, status: nextStatus, receipts };
        if (stepIndex > index && !isStepDone(nextStatus)) return { ...step, status: "Pending" };
        return step;
      });
    });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="lg"
      disableScrollLock
      disableRestoreFocus
    >
      <DialogContent sx={{ pt: 3, pb: 1 }}>
        <Stack spacing={2.5}>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ alignItems: { md: "stretch" } }}>
            <SurfaceCard sx={{ flex: 1.4 }}>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ alignItems: { sm: "center" } }}>
                <Box
                  sx={{
                    width: { xs: "100%", sm: 112 },
                    height: { xs: 140, sm: 112 },
                    borderRadius: 2,
                    flexShrink: 0,
                    background: coverByEvent[booking?.event_type ?? ""] ?? coverByEvent.Wedding,
                    display: "grid",
                    placeItems: "center",
                    color: "#fff",
                  }}
                >
                  <PhotoCameraRoundedIcon sx={{ fontSize: 36 }} />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 800, fontSize: { xs: 18, md: 20 } }}>
                    {delivery?.client_name} – {booking?.event_type ?? "Booking"}
                  </Typography>
                  <Stack direction="row" spacing={1.5} useFlexGap sx={{ mt: 0.75, flexWrap: "wrap", color: "text.secondary" }}>
                    <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                      <CalendarMonthRoundedIcon sx={{ fontSize: 16 }} />
                      <Typography variant="body2">{booking ? formatDates(booking.event_dates) : "—"}</Typography>
                    </Stack>
                    <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                      <LocationOnRoundedIcon sx={{ fontSize: 16 }} />
                      <Typography variant="body2">{booking?.venue ?? "—"}</Typography>
                    </Stack>
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    Booking ID: {delivery?.booking_code}
                  </Typography>
                  <Stack direction="row" spacing={1} useFlexGap sx={{ mt: 1.25, flexWrap: "wrap" }}>
                    {booking?.event_type ? <StatusChip label={booking.event_type} /> : null}
                    {booking?.package_name ? <StatusChip label={booking.package_name} /> : null}
                    {booking?.status ? <StatusChip label={booking.status} /> : null}
                  </Stack>
                </Box>
              </Stack>
            </SurfaceCard>

            <SurfaceCard sx={{ flex: 1 }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 1.25 }}>
                <PersonRoundedIcon sx={{ fontSize: 18, color: "text.secondary" }} />
                <Typography sx={{ fontWeight: 800 }}>Client details</Typography>
              </Stack>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <Box component="span" sx={{ color: "text.secondary" }}>Name: </Box>
                {client?.name ?? delivery?.client_name ?? "—"}
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <Box component="span" sx={{ color: "text.secondary" }}>Phone: </Box>
                {client?.phone ?? "—"}
              </Typography>
              <Typography variant="body2">
                <Box component="span" sx={{ color: "text.secondary" }}>Email: </Box>
                {client?.email ?? "—"}
              </Typography>
            </SurfaceCard>
          </Stack>

          <SurfaceCard>
            <Typography sx={{ fontWeight: 800, mb: 2 }}>Delivery process</Typography>
            <Box sx={{ overflowX: "auto", pb: 0.5 }}>
              <Stack direction="row" sx={{ minWidth: 840, alignItems: "flex-start" }}>
                {DELIVERY_STEPS.map((step, index) => {
                  const status = steps[index]?.status ?? "Pending";
                  const done = isStepDone(status);
                  const unlocked = isStepUnlocked(steps, index);
                  const prevDone = index > 0 && isStepDone(steps[index - 1]?.status ?? "Pending");
                  const active = currentIndex === index || (currentIndex === -1 && index === DELIVERY_STEPS.length - 1);
                  return (
                    <Box key={step.id} sx={{ flex: 1, minWidth: 0, textAlign: "center", px: 0.5, opacity: unlocked ? 1 : 0.4 }}>
                      <Stack direction="row" sx={{ alignItems: "center", mb: 1 }}>
                        <Box sx={{ flex: 1, height: 2, bgcolor: index === 0 ? "transparent" : prevDone ? "#22C55E" : "#E5E7EB" }} />
                        <Box
                          sx={{
                            width: 28,
                            height: 28,
                            borderRadius: "50%",
                            display: "grid",
                            placeItems: "center",
                            bgcolor: done ? "#22C55E" : "#fff",
                            color: done ? "#fff" : active ? "#16A34A" : "#9CA3AF",
                            border: done ? "none" : `2px solid ${active ? "#22C55E" : "#E5E7EB"}`,
                            fontSize: 12,
                            fontWeight: 800,
                          }}
                        >
                          {done ? <CheckRoundedIcon sx={{ fontSize: 16 }} /> : index + 1}
                        </Box>
                        <Box sx={{ flex: 1, height: 2, bgcolor: index === DELIVERY_STEPS.length - 1 ? "transparent" : done ? "#22C55E" : "#E5E7EB" }} />
                      </Stack>
                      <Typography sx={{ fontSize: 11, fontWeight: 700, lineHeight: 1.25 }}>{step.label}</Typography>
                      <Typography sx={{ fontSize: 10, color: "text.secondary", mt: 0.25 }}>
                        {status === "Skip" ? "Skipped" : done ? formatDate(delivery?.due_date ?? "") : status}
                      </Typography>
                    </Box>
                  );
                })}
              </Stack>
            </Box>
          </SurfaceCard>

          <SurfaceCard>
            <Typography sx={{ fontWeight: 800, mb: 2 }}>Delivery items</Typography>
            <Stack spacing={1.75}>
              {DELIVERY_STEPS.map((step, index) => {
                const status = steps[index]?.status ?? "Pending";
                const unlocked = isStepUnlocked(steps, index);
                const tone = getStatusTone(status);
                const isDataReceived = step.id === DATA_RECEIVED_STEP_ID;
                const receipts = steps[index]?.receipts ?? [];
                const progress = isDataReceived ? receiptProgress(receipts) : stepProgress(status);
                const row = (
                  <Stack
                    direction={{ xs: "column", md: "row" }}
                    spacing={1.5}
                    sx={{ alignItems: { md: "center" }, opacity: unlocked ? 1 : 0.5 }}
                  >
                    <Box sx={{ flex: 1.4, minWidth: 0 }}>
                      <Typography sx={{ fontWeight: 800 }}>{step.label}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {unlocked
                          ? isDataReceived
                            ? "Confirm data received for each assigned team member."
                            : step.description
                          : "Clear the previous step first."}
                      </Typography>
                    </Box>
                    {isDataReceived ? (
                      <Box sx={{ width: { xs: "100%", md: 180 }, flexShrink: 0 }}>
                        <StatusChip label={status} />
                      </Box>
                    ) : (
                      <StatusRadios
                        label="Status"
                        value={status}
                        options={DELIVERY_STEP_STATUSES}
                        disabled={!unlocked}
                        onChange={(next) => setStepStatus(step.id, next as DeliveryStepStatus)}
                      />
                    )}
                    <Box sx={{ flex: 1, minWidth: 140 }}>
                      <Stack direction="row" sx={{ justifyContent: "space-between", mb: 0.5 }}>
                        <Typography variant="caption" sx={{ color: tone.color, fontWeight: 700 }}>
                          {isDataReceived
                            ? `${receipts.filter((item) => item.status === "Received" || item.status === "Skip").length}/${receipts.length || assignments.length} members`
                            : status}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {progress}%
                        </Typography>
                      </Stack>
                      <LinearProgress
                        variant="determinate"
                        value={progress}
                        sx={{
                          height: 8,
                          borderRadius: 99,
                          bgcolor: "#EEF2F7",
                          "& .MuiLinearProgress-bar": {
                            bgcolor: status === "Skip" ? "#9CA3AF" : status === "Completed" ? "#22C55E" : status === "In Progress" ? "#3B82F6" : "#D1D5DB",
                            borderRadius: 99,
                          },
                        }}
                      />
                    </Box>
                  </Stack>
                );

                if (!isDataReceived) {
                  return <Box key={step.id}>{row}</Box>;
                }

                return (
                  <Accordion
                    key={step.id}
                    disableGutters
                    elevation={0}
                    expanded={unlocked && receiptsOpen}
                    onChange={(_, next) => setReceiptsOpen(next)}
                    disabled={!unlocked}
                    sx={{
                      border: "1px solid #EEF0F5",
                      borderRadius: "12px !important",
                      "&::before": { display: "none" },
                    }}
                  >
                    <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>{row}</AccordionSummary>
                    <AccordionDetails sx={{ pt: 0 }}>
                      {assignments.length === 0 ? (
                        <Stack spacing={1.25}>
                          <Typography variant="body2" color="text.secondary">
                            No team members are assigned to this booking yet.
                          </Typography>
                          <StatusRadios
                            label="Step status"
                            value={status}
                            options={DELIVERY_STEP_STATUSES}
                            onChange={(next) => setStepStatus(step.id, next as DeliveryStepStatus)}
                          />
                        </Stack>
                      ) : (
                        <Box sx={{ overflowX: "auto" }}>
                          <Table size="small" sx={{ minWidth: 680 }}>
                            <TableHead>
                              <TableRow>
                                <TableCell sx={{ fontWeight: 700, color: "text.secondary" }}>Team member</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: "text.secondary" }}>Role</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: "text.secondary" }}>Date</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: "text.secondary" }}>Location</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: "text.secondary", minWidth: 280 }}>
                                  Data received
                                </TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {assignments.map((assignment) => {
                                const receipt = receipts.find((item) => item.assignment_id === assignment.id);
                                return (
                                  <TableRow key={assignment.id} hover>
                                    <TableCell sx={{ fontWeight: 700 }}>{assignment.member_name}</TableCell>
                                    <TableCell>{assignment.role}</TableCell>
                                    <TableCell>{formatDate(assignment.event_date)}</TableCell>
                                    <TableCell>{assignment.location}</TableCell>
                                    <TableCell>
                                      <StatusRadios
                                        label=""
                                        value={receipt?.status ?? "Pending"}
                                        options={DELIVERY_RECEIPT_STATUSES}
                                        onChange={(next) =>
                                          setReceiptStatus(assignment.id, next as DeliveryReceiptStatus)
                                        }
                                      />
                                    </TableCell>
                                  </TableRow>
                                );
                              })}
                            </TableBody>
                          </Table>
                        </Box>
                      )}
                    </AccordionDetails>
                  </Accordion>
                );
              })}
            </Stack>
          </SurfaceCard>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={() => onSave(steps)}>
          Update delivery
        </Button>
      </DialogActions>
    </Dialog>
  );
}
