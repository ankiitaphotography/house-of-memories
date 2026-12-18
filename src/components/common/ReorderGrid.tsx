"use client";

import DragIndicatorRoundedIcon from "@mui/icons-material/DragIndicatorRounded";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useState, type ReactNode } from "react";

export function reorderItems<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return list;
  const next = list.slice();
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

interface ReorderGridProps<T> {
  items: T[];
  onReorder: (next: T[]) => void;
  getKey: (item: T, index: number) => string;
  gridSize?: { xs?: number; sm?: number; md?: number };
  renderItem: (item: T, index: number) => ReactNode;
  hint?: string;
}

export function ReorderGrid<T>({
  items,
  onReorder,
  getKey,
  gridSize = { xs: 12, sm: 6, md: 4 },
  renderItem,
  hint,
}: ReorderGridProps<T>) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  const completeDrop = (toIndex: number) => {
    if (dragIndex === null) return;
    const fromIndex = dragIndex;
    setDragIndex(null);
    setOverIndex(null);
    if (fromIndex !== toIndex) onReorder(reorderItems(items, fromIndex, toIndex));
  };

  return (
    <Box>
      {hint ? (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.25 }}>
          {hint}
        </Typography>
      ) : null}
      <Grid container spacing={2}>
        {items.map((item, index) => (
          <Grid
            key={getKey(item, index)}
            size={gridSize}
            onDragOver={(event) => {
              event.preventDefault();
              event.dataTransfer.dropEffect = "move";
              if (dragIndex !== null && dragIndex !== index) setOverIndex(index);
            }}
            onDrop={(event) => {
              event.preventDefault();
              completeDrop(index);
            }}
            sx={{
              transition: "opacity 0.15s ease",
              opacity: dragIndex === index ? 0.45 : 1,
            }}
          >
            <Stack
              direction="row"
              spacing={0.5}
              sx={{
                alignItems: "flex-start",
                height: "100%",
                borderRadius: 2,
                outline: overIndex === index ? "2px dashed" : "none",
                outlineColor: "primary.main",
                outlineOffset: 4,
              }}
            >
              <IconButton
                size="small"
                draggable
                onDragStart={(event) => {
                  setDragIndex(index);
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData("text/plain", String(index));
                }}
                onDragEnd={() => {
                  setDragIndex(null);
                  setOverIndex(null);
                }}
                sx={{ cursor: "grab", mt: 0.75, color: "text.secondary", flexShrink: 0 }}
                aria-label="Drag to reorder"
              >
                <DragIndicatorRoundedIcon fontSize="small" />
              </IconButton>
              <Box sx={{ flex: 1, minWidth: 0 }}>{renderItem(item, index)}</Box>
            </Stack>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}