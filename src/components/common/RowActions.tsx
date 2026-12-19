"use client";

import IconButton from "@mui/material/IconButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import LanguageRoundedIcon from "@mui/icons-material/LanguageRounded";
import FlagRoundedIcon from "@mui/icons-material/FlagRounded";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import MoreVertRoundedIcon from "@mui/icons-material/MoreVertRounded";
import { useState } from "react";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";

interface RowActionsProps {
  onEdit: () => void;
  onEditStoryDetails?: () => void;
  onStatus?: () => void;
  onHistory?: () => void;
  onDelete?: () => void;
  deleteLabel?: string;
}

export function RowActions({
  onEdit,
  onEditStoryDetails,
  onStatus,
  onHistory,
  onDelete,
  deleteLabel,
}: RowActionsProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
      <IconButton
        size="small"
        aria-label="Actions"
        onMouseDown={(event) => event.preventDefault()}
        onClick={(event) => {
          event.stopPropagation();
          setAnchor(event.currentTarget);
        }}
        sx={{ border: "1px solid #EEF0F5", bgcolor: "#F8FAFC" }}
      >
        <MoreVertRoundedIcon fontSize="small" />
      </IconButton>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        disableScrollLock
        disableAutoFocus
        disableAutoFocusItem
        disableEnforceFocus
        disableRestoreFocus
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{
          paper: {
            sx: { minWidth: 180 },
          },
        }}
      >
        <MenuItem
          onClick={() => {
            setAnchor(null);
            onEdit();
          }}
        >
          <ListItemIcon>
            <EditRoundedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Edit</ListItemText>
        </MenuItem>
        {onEditStoryDetails ? (
          <MenuItem
            onClick={() => {
              setAnchor(null);
              onEditStoryDetails();
            }}
          >
            <ListItemIcon>
              <LanguageRoundedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Website story details</ListItemText>
          </MenuItem>
        ) : null}
        {onStatus ? (
          <MenuItem
            onClick={() => {
              setAnchor(null);
              onStatus();
            }}
          >
            <ListItemIcon>
              <FlagRoundedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Update status</ListItemText>
          </MenuItem>
        ) : null}
        {onHistory ? (
          <MenuItem
            onClick={() => {
              setAnchor(null);
              onHistory();
            }}
          >
            <ListItemIcon>
              <HistoryRoundedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Payment history</ListItemText>
          </MenuItem>
        ) : null}
        {onDelete ? (
          <MenuItem
            onClick={() => {
              setAnchor(null);
              setConfirmOpen(true);
            }}
            sx={{ color: "error.main" }}
          >
            <ListItemIcon sx={{ color: "error.main" }}>
              <DeleteOutlineRoundedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Delete</ListItemText>
          </MenuItem>
        ) : null}
      </Menu>
      {onDelete ? (
        <ConfirmDialog
          open={confirmOpen}
          title="Delete record"
          message={`Are you sure you want to delete ${deleteLabel ?? "this record"}? This cannot be undone.`}
          confirmLabel="Delete"
          cancelLabel="Cancel"
          onCancel={() => setConfirmOpen(false)}
          onConfirm={() => {
            setConfirmOpen(false);
            onDelete();
          }}
        />
      ) : null}
    </>
  );
}
