"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { motion } from "framer-motion";
import { useState } from "react";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { FormDialog } from "@/components/common/FormDialog";
import { PageHeader } from "@/components/common/PageHeader";
import { RowActions } from "@/components/common/RowActions";
import { StatusDialog } from "@/components/common/StatusDialog";
import { StatusTabs } from "@/components/common/StatusTabs";
import { SurfaceCard } from "@/components/common/SurfaceCard";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { portfolioItems as seed } from "@/data/dummy";
import { FEATURED_STATUSES, num, portfolioFields } from "@/data/forms";
import { useLocalRows } from "@/hooks/useLocalRows";
import { useStatusFilter } from "@/hooks/useStatusFilter";
import type { PortfolioItem } from "@/types";

const MotionCard = motion.create(SurfaceCard);
const covers = [
  "linear-gradient(135deg, #1C2740, #5B9AFF)",
  "linear-gradient(135deg, #7C3AED, #F59E0B)",
  "linear-gradient(135deg, #EC4899, #F9A8D4)",
  "linear-gradient(135deg, #0B1220, #64748B)",
];

export default function PortfolioPage() {
  const { notify } = useFeedback();
  const { rows, addRow, updateRow, deleteRow } = useLocalRows(seed);
  const [formOpen, setFormOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [selected, setSelected] = useState<PortfolioItem | null>(null);
  const { statusTab, setStatusTab, counts, visible } = useStatusFilter(
    rows,
    FEATURED_STATUSES,
    (row) => (row.featured ? "Featured" : "Regular"),
    (row) => `${row.title} ${row.category}`,
  );

  return (
    <AnimatedPage>
      <PageHeader
        title="Portfolio"
        subtitle="Featured stories from the studio — placeholder covers until media is connected."
        action={
          <Button
            variant="contained"
            startIcon={<AddRoundedIcon />}
            onClick={() => {
              setSelected(null);
              setFormOpen(true);
            }}
          >
            Add story
          </Button>
        }
      />
      <StatusTabs value={statusTab} options={FEATURED_STATUSES} counts={counts} onChange={setStatusTab} />
      <Grid container spacing={2.2}>
        {visible.map((item, index) => (
          <Grid key={item.id} size={{ xs: 12, sm: 6, lg: 4 }}>
            <MotionCard
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
              whileHover={{ y: -6, boxShadow: "0 18px 40px rgba(15,23,42,0.1)" }}
              sx={{ p: 1.4, overflow: "hidden" }}
            >
              <Box sx={{ height: 168, borderRadius: 2.5, background: item.cover, mb: 1.6 }} />
              <Stack direction="row" sx={{ px: 0.6, pb: 0.6, justifyContent: "space-between", alignItems: "center" }}>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 800 }}>{item.title}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {item.shots} shots
                  </Typography>
                </Box>
                <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                  <Chip
                    size="small"
                    label={item.featured ? `${item.category} · Featured` : item.category}
                    sx={{ fontWeight: 700 }}
                  />
                  <RowActions
                    onEdit={() => {
                      setSelected(item);
                      setFormOpen(true);
                    }}
                    onStatus={() => {
                      setSelected(item);
                      setStatusOpen(true);
                    }}
                    deleteLabel={item.title}
                    onDelete={() => {
                      deleteRow(item.id);
                      notify("Portfolio story deleted.");
                    }}
                  />
                </Stack>
              </Stack>
            </MotionCard>
          </Grid>
        ))}
      </Grid>

      <FormDialog
        open={formOpen}
        title={selected ? "Edit story" : "Add story"}
        fields={portfolioFields}
        initialValues={
          selected
            ? { ...selected, featured: selected.featured ? "Featured" : "Regular" }
            : { category: "Wedding", featured: "Regular" }
        }
        submitLabel={selected ? "Update story" : "Add story"}
        onClose={() => setFormOpen(false)}
        onSubmit={(values) => {
          const patch = {
            title: values.title,
            category: values.category,
            shots: num(values.shots),
            featured: values.featured === "Featured",
          };
          if (selected) {
            updateRow(selected.id, patch);
            notify("Portfolio story updated. Dummy data only for now.");
          } else {
            addRow((id) => ({
              id,
              cover: covers[id % covers.length],
              ...patch,
            }));
            notify("Portfolio story added. Dummy data only for now.");
          }
          setFormOpen(false);
        }}
      />

      <StatusDialog
        open={statusOpen}
        title="Update story status"
        value={selected?.featured ? "Featured" : "Regular"}
        options={FEATURED_STATUSES}
        onClose={() => setStatusOpen(false)}
        onSave={(status) => {
          if (selected) {
            updateRow(selected.id, { featured: status === "Featured" });
            notify("Portfolio status updated.");
          }
          setStatusOpen(false);
        }}
      />
    </AnimatedPage>
  );
}
