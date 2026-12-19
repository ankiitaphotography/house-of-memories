"use client";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import { Fragment, useEffect, useRef, useState } from "react";
import { ImageUploadField } from "@/components/common/ImageUploadField";
import { isMemberBusyOnDate, type DateAssignmentDraft } from "@/components/providers/AssignmentsProvider";
import { ASSIGNMENT_STATUSES, bookingNeedsAssignments } from "@/data/forms";
import { formatDate, isPastDate, parseDateList, todayKey } from "@/lib/format";
import type { Assignment, TeamMember } from "@/types";

export interface FormField {
  name: string;
  label: string;
  type?: "text" | "number" | "date" | "dates" | "select" | "multiselect" | "autocomplete" | "textarea" | "image";
  required?: boolean;
  options?: string[];
  optionsFrom?: { field: string; options: Record<string, string[]> };
  fillFields?: Record<string, Record<string, string>>;
  /** When set, fillFields are looked up as `${values[fillKeyFrom]}||${selectedValue}`. */
  fillKeyFrom?: string;
  showWhen?: { field: string; equals: string };
  minField?: string;
  disabled?: boolean;
  helperText?: string;
  /** Renders a heading above this field when it changes (groups long forms). */
  section?: string;
  onAdd?: (query: string) => void;
}

interface FormDialogProps {
  open: boolean;
  title: string;
  fields: FormField[];
  initialValues?: Record<string, unknown> | object;
  submitLabel?: string;
  maxWidth?: "xs" | "sm" | "md";
  teamMembers?: TeamMember[];
  assignmentRows?: Assignment[];
  bookingCode?: string;
  initialAssignments?: DateAssignmentDraft[];
  applyValues?: { token: number; values: Record<string, string> };
  onClose: () => void;
  onSubmit: (values: Record<string, string>, assignments: DateAssignmentDraft[]) => void;
}

const EMPTY_TEAM: TeamMember[] = [];
const EMPTY_ASSIGNMENT_ROWS: Assignment[] = [];
const EMPTY_DRAFTS: DateAssignmentDraft[] = [];

function toFormValues(fields: FormField[], initial?: FormDialogProps["initialValues"]) {
  const source = (initial ?? {}) as Record<string, unknown>;
  return Object.fromEntries(
    fields.map((field) => {
      const value = source[field.name];
      if (value == null) return [field.name, ""];
      if (Array.isArray(value)) return [field.name, value.join(",")];
      return [field.name, String(value)];
    }),
  );
}

export function FormDialog({
  open,
  title,
  fields,
  initialValues,
  submitLabel = "Save",
  maxWidth = "sm",
  teamMembers = EMPTY_TEAM,
  assignmentRows = EMPTY_ASSIGNMENT_ROWS,
  bookingCode,
  initialAssignments = EMPTY_DRAFTS,
  applyValues,
  onClose,
  onSubmit,
}: FormDialogProps) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const [values, setValues] = useState<Record<string, string>>({});
  const [draftDates, setDraftDates] = useState<Record<string, string>>({});
  const [dateErrors, setDateErrors] = useState<Record<string, string>>({});
  const [assignments, setAssignments] = useState<DateAssignmentDraft[]>([]);
  const [assignmentError, setAssignmentError] = useState("");
  const [autoQuery, setAutoQuery] = useState<Record<string, string>>({});
  const seedRef = useRef({ fields, initialValues, initialAssignments });
  seedRef.current = { fields, initialValues, initialAssignments };

  useEffect(() => {
    if (!open) return;
    const seed = seedRef.current;
    setValues(toFormValues(seed.fields, seed.initialValues));
    setDraftDates({});
    setDateErrors({});
    setAssignments(seed.initialAssignments);
    setAssignmentError("");
    setAutoQuery({});
  }, [open]);

  useEffect(() => {
    if (!open || !applyValues) return;
    setValues((current) => ({ ...current, ...applyValues.values }));
    setAutoQuery((current) => ({ ...current, ...applyValues.values }));
  }, [applyValues, open]);

  const selectOptions = (field: FormField) => {
    const options = field.optionsFrom
      ? (field.optionsFrom.options[values[field.optionsFrom.field] ?? ""] ?? [])
      : (field.options ?? []);
    const current = values[field.name];
    if (current && !options.includes(current)) return [current, ...options];
    return options;
  };

  const fieldHelperText = (field: FormField) => {
    if (field.helperText) return field.helperText;
    if (!field.optionsFrom) return undefined;
    if (!values[field.optionsFrom.field]) return "Select an event type first.";
    if (selectOptions(field).length === 0) return "No packages for this event type.";
    return undefined;
  };

  const fillLookupKey = (field: FormField, selected: string, draft: Record<string, string>) => {
    if (field.fillKeyFrom) return `${draft[field.fillKeyFrom] ?? ""}||${selected}`;
    return selected;
  };

  const applyFieldValue = (field: FormField, next: string) => {
    setAutoQuery((current) => ({ ...current, [field.name]: next }));
    setValues((current) => {
      const updated = { ...current, [field.name]: next };
      Object.assign(updated, field.fillFields?.[fillLookupKey(field, next, updated)] ?? {});
      for (const other of fields) {
        if (other.minField === field.name && updated[other.name] && updated[other.name] < next) {
          updated[other.name] = next;
        }
        if (other.optionsFrom?.field === field.name) {
          const allowed = other.optionsFrom.options[next] ?? [];
          if (updated[other.name] && !allowed.includes(updated[other.name])) {
            updated[other.name] = "";
          } else if (updated[other.name] && other.fillFields) {
            Object.assign(
              updated,
              other.fillFields[fillLookupKey(other, updated[other.name], updated)] ?? {},
            );
          }
        }
      }
      return updated;
    });
  };

  const visibleFields = fields.filter(
    (field) => !field.showWhen || values[field.showWhen.field] === field.showWhen.equals,
  );
  const eventDates = parseDateList(values.event_dates ?? "");
  const showAssignments =
    bookingNeedsAssignments(values.status) && eventDates.length > 0 && teamMembers.length > 0;

  const isMemberBusy = (memberName: string, eventDate: string) =>
    isMemberBusyOnDate(assignmentRows, memberName, eventDate, bookingCode);

  const dateKey = eventDates.join(",");

  useEffect(() => {
    if (!showAssignments) return;
    const dates = dateKey ? dateKey.split(",") : [];
    setAssignments((current) => {
      const next = dates.map(
        (date) =>
          current.find((row) => row.event_date === date) ??
          seedRef.current.initialAssignments.find((row) => row.event_date === date) ?? {
            event_date: date,
            member_names: [],
            status: "Scheduled" as const,
          },
      );
      const unchanged =
        next.length === current.length &&
        next.every(
          (row, index) =>
            row.event_date === current[index]?.event_date &&
            row.status === current[index]?.status &&
            row.member_names.join("|") === current[index]?.member_names.join("|"),
        );
      return unchanged ? current : next;
    });
  }, [dateKey, showAssignments]);

  const addDate = (name: string, date: string) => {
    if (!date) return;
    if (isPastDate(date)) {
      setDraftDates((current) => ({ ...current, [name]: "" }));
      setDateErrors((current) => ({ ...current, [name]: "Past dates cannot be added." }));
      return;
    }
    setValues((current) => {
      const next = parseDateList(current[name] ?? "");
      if (!next.includes(date)) next.push(date);
      return { ...current, [name]: next.sort().join(",") };
    });
    setDraftDates((current) => ({ ...current, [name]: "" }));
    setDateErrors((current) => ({ ...current, [name]: "" }));
  };

  const removeDate = (name: string, date: string) => {
    setValues((current) => ({
      ...current,
      [name]: parseDateList(current[name] ?? "")
        .filter((item) => item !== date)
        .join(","),
    }));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const payload = { ...values };
    const errors: Record<string, string> = {};
    for (const field of fields) {
      if (field.showWhen && payload[field.showWhen.field] !== field.showWhen.equals) {
        payload[field.name] = "";
        continue;
      }
      if (field.type === "dates") {
        const dates = parseDateList(payload[field.name] ?? "");
        const existing = Array.isArray((initialValues as Record<string, unknown> | undefined)?.[field.name])
          ? ((initialValues as Record<string, unknown>)[field.name] as string[])
          : parseDateList(String((initialValues as Record<string, unknown> | undefined)?.[field.name] ?? ""));
        if (field.required && dates.length === 0) {
          errors[field.name] = "Add at least one date.";
        } else if (dates.some((date) => isPastDate(date) && !existing.includes(date))) {
          errors[field.name] = "Past dates cannot be added.";
        }
      }
      if (field.type === "image" && field.required && !(payload[field.name] ?? "").trim()) {
        errors[field.name] = "Upload an image.";
      }
    }
    if (Object.keys(errors).length) {
      setDateErrors(errors);
      return;
    }
    if (bookingNeedsAssignments(payload.status) && teamMembers.length) {
      const rows = eventDates.map(
        (date) =>
          assignments.find((row) => row.event_date === date) ?? {
            event_date: date,
            member_names: [],
            status: "Scheduled" as const,
          },
      );
      if (rows.some((row) => row.member_names.length === 0)) {
        setAssignmentError("Assign at least one team member for every event date.");
        return;
      }
      const conflict = rows.some((row) =>
        row.member_names.some((name) => isMemberBusy(name, row.event_date)),
      );
      if (conflict) {
        setAssignmentError("A selected member is already assigned to another booking on that date.");
        return;
      }
      setAssignmentError("");
      onSubmit(payload, rows);
      return;
    }
    onSubmit(payload, []);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={fullScreen}
      maxWidth={showAssignments ? "md" : maxWidth}
      fullWidth
      disableScrollLock
      disableRestoreFocus
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: 800 }}>{title}</DialogTitle>
        <DialogContent
          sx={{
            pt: 1.5,
            maxHeight: "min(72vh, 720px)",
            overflowY: "auto",
          }}
        >
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            {visibleFields.map((field, fieldIndex) => {
              const section = field.section;
              const prevSection = fieldIndex > 0 ? visibleFields[fieldIndex - 1]?.section : undefined;
              const showSection = section && section !== prevSection;
              const sectionHeader = showSection ? (
                <Grid key={`section-${section}`} size={{ xs: 12 }}>
                  <Typography sx={{ fontWeight: 800, fontSize: 14, color: "text.secondary", pt: fieldIndex ? 1 : 0 }}>
                    {section}
                  </Typography>
                </Grid>
              ) : null;
              const fieldNode =
              field.type === "dates" ? (
                <Grid key={field.name} size={{ xs: 12 }}>
                  <TextField
                    type="date"
                    label={field.label}
                    value={draftDates[field.name] ?? ""}
                    fullWidth
                    error={Boolean(dateErrors[field.name])}
                    helperText={
                      dateErrors[field.name] || "Pick today or a future date. Gaps like 1, 4, 7 are allowed."
                    }
                    slotProps={{
                      inputLabel: { shrink: true },
                      htmlInput: { min: todayKey() },
                    }}
                    onChange={(event) => addDate(field.name, event.target.value)}
                  />
                  <Stack direction="row" spacing={1} useFlexGap sx={{ mt: 1.25, flexWrap: "wrap" }}>
                    {parseDateList(values[field.name] ?? "").length ? (
                      parseDateList(values[field.name] ?? "").map((date) => (
                        <Chip key={date} label={formatDate(date)} onDelete={() => removeDate(field.name, date)} />
                      ))
                    ) : (
                      <Typography variant="caption" color="text.secondary">
                        No dates added yet.
                      </Typography>
                    )}
                  </Stack>
                </Grid>
              ) : field.type === "multiselect" ? (
                <Grid key={field.name} size={{ xs: 12, sm: 6 }}>
                  <Autocomplete
                    multiple
                    options={selectOptions(field)}
                    value={(values[field.name] ?? "").split(",").map((part) => part.trim()).filter(Boolean)}
                    disabled={Boolean(field.disabled)}
                    onChange={(_, next) => applyFieldValue(field, next.join(","))}
                    slotProps={{ chip: { size: "small" } }}
                    renderValue={(selected, getItemProps) =>
                      selected.map((option, index) => {
                        const { key, ...itemProps } = getItemProps({ index });
                        return <Chip key={key} size="small" label={option} {...itemProps} />;
                      })
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label={field.label}
                        required={field.required}
                        helperText={fieldHelperText(field) ?? "Optional — pick one or more add-ons."}
                      />
                    )}
                  />
                </Grid>
              ) : field.type === "autocomplete" ? (
                <Grid key={field.name} size={{ xs: 12, sm: 6 }}>
                  <Stack direction="row" spacing={1}>
                    <Autocomplete
                      sx={{ flex: 1, minWidth: 0 }}
                      options={selectOptions(field)}
                      value={values[field.name] || null}
                      disabled={Boolean(field.disabled)}
                      inputValue={autoQuery[field.name] ?? values[field.name] ?? ""}
                      onInputChange={(_, next, reason) => {
                        if (reason === "reset" && field.disabled) return;
                        setAutoQuery((current) => ({ ...current, [field.name]: next }));
                      }}
                      onChange={(_, next) => applyFieldValue(field, next ?? "")}
                      noOptionsText="No client found. Use + to add one."
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label={field.label}
                          required={field.required}
                          helperText={fieldHelperText(field)}
                          placeholder="Search client"
                        />
                      )}
                    />
                    {field.onAdd && !field.disabled ? (
                      <Box sx={{ display: "flex", alignItems: "center", height: 56, mt: 2 }}>
                        <IconButton
                          color="primary"
                          aria-label="Add client"
                          onClick={() => field.onAdd?.(autoQuery[field.name] ?? values[field.name] ?? "")}
                          sx={{
                            border: "1px solid #EEF0F5",
                            bgcolor: "#F8FAFC",
                          }}
                        >
                          <AddRoundedIcon />
                        </IconButton>
                      </Box>
                    ) : null}
                  </Stack>
                </Grid>
              ) : field.type === "image" ? (
                <Grid key={field.name} size={{ xs: 12, sm: 6 }}>
                  <ImageUploadField
                    label={field.label}
                    value={values[field.name] ?? ""}
                    required={field.required}
                    disabled={Boolean(field.disabled)}
                    helperText={fieldHelperText(field)}
                    errorText={dateErrors[field.name]}
                    onChange={(url) => {
                      applyFieldValue(field, url);
                      setDateErrors((current) => ({ ...current, [field.name]: "" }));
                    }}
                  />
                </Grid>
              ) : (
                <Grid key={field.name} size={{ xs: 12, sm: field.type === "textarea" ? 12 : 6 }}>
                  <TextField
                    select={field.type === "select"}
                    type={field.type === "select" || field.type === "textarea" ? undefined : field.type ?? "text"}
                    label={field.label}
                    name={field.name}
                    value={values[field.name] ?? ""}
                    required={field.required}
                    fullWidth
                    disabled={Boolean(field.disabled || (field.optionsFrom && !values[field.optionsFrom.field]))}
                    helperText={fieldHelperText(field)}
                    multiline={field.type === "textarea"}
                    minRows={field.type === "textarea" ? 3 : undefined}
                    slotProps={{
                      inputLabel: field.type === "date" ? { shrink: true } : undefined,
                      htmlInput: field.minField && values[field.minField] ? { min: values[field.minField] } : undefined,
                    }}
                    onChange={(event) => applyFieldValue(field, event.target.value)}
                  >
                    {field.type === "select"
                      ? selectOptions(field).map((option) => (
                          <MenuItem key={option} value={option}>
                            {option}
                          </MenuItem>
                        ))
                      : null}
                  </TextField>
                </Grid>
              );
              return (
                <Fragment key={field.name}>
                  {sectionHeader}
                  {fieldNode}
                </Fragment>
              );
            })}
          </Grid>
          {showAssignments ? (
            <Box sx={{ mt: 2.5 }}>
              <Typography sx={{ fontWeight: 800, mb: 1 }}>Team assignments</Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1.25 }}>
                Shown for Confirmed and Completed bookings. Assign one or more members per date. A member already
                booked on that date for another booking cannot be selected.
              </Typography>
              <Table size="small" sx={{ minWidth: 520 }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Event date</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Assign to</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {eventDates.map((date, index) => {
                    const row = assignments.find((item) => item.event_date === date);
                    return (
                      <TableRow key={date}>
                        <TableCell sx={{ whiteSpace: "nowrap", fontWeight: 600 }}>
                          Event {index + 1}: {formatDate(date)}
                        </TableCell>
                        <TableCell sx={{ minWidth: 260 }}>
                          <Autocomplete
                            multiple
                            disableCloseOnSelect
                            size="small"
                            options={teamMembers}
                            value={teamMembers.filter((member) => (row?.member_names ?? []).includes(member.name))}
                            isOptionEqualToValue={(option, value) => option.id === value.id}
                            getOptionLabel={(member) => `${member.name} · ${member.role}`}
                            getOptionDisabled={(member) => isMemberBusy(member.name, date)}
                            onChange={(_, next) => {
                              setAssignments((current) =>
                                current.map((item) =>
                                  item.event_date === date
                                    ? { ...item, member_names: next.map((member) => member.name) }
                                    : item,
                                ),
                              );
                              setAssignmentError("");
                            }}
                            renderValue={(selected, getItemProps) =>
                              selected.map((member, memberIndex) => (
                                <Chip
                                  {...getItemProps({ index: memberIndex })}
                                  key={member.id}
                                  size="small"
                                  label={member.name}
                                />
                              ))
                            }
                            renderOption={(props, member) => {
                              const { key, ...optionProps } = props;
                              const busy = isMemberBusy(member.name, date);
                              return (
                                <li key={key} {...optionProps}>
                                  {member.name} · {member.role}
                                  {busy ? " — booked this date" : ""}
                                </li>
                              );
                            }}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                placeholder={(row?.member_names ?? []).length ? "" : "Select members"}
                              />
                            )}
                          />
                        </TableCell>
                        <TableCell>
                          <TextField
                            select
                            size="small"
                            fullWidth
                            value={row?.status ?? "Scheduled"}
                            onChange={(event) => {
                              const status = event.target.value as DateAssignmentDraft["status"];
                              setAssignments((current) =>
                                current.map((item) => (item.event_date === date ? { ...item, status } : item)),
                              );
                            }}
                          >
                            {ASSIGNMENT_STATUSES.map((status) => (
                              <MenuItem key={status} value={status}>
                                {status}
                              </MenuItem>
                            ))}
                          </TextField>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              {assignmentError ? (
                <Typography color="error" variant="caption" sx={{ display: "block", mt: 1, fontWeight: 700 }}>
                  {assignmentError}
                </Typography>
              ) : null}
            </Box>
          ) : null}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained">
            {submitLabel}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
