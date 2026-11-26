"use client";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { DataTable } from "@/components/common/DataTable";
import { FormDialog } from "@/components/common/FormDialog";
import { PageHeader } from "@/components/common/PageHeader";
import { RowActions } from "@/components/common/RowActions";
import { SearchField } from "@/components/common/SearchField";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { usePackageOfferings } from "@/components/providers/PackageOfferingsProvider";
import { packageAddonFields } from "@/data/forms";
import type { Column, PackageAddon } from "@/types";

export default function OfferingsAddonsPage() {
  const { notify } = useFeedback();
  const { addons, addAddon, updateAddon, deleteAddon } = usePackageOfferings();
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [selected, setSelected] = useState<PackageAddon | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return addons
      .slice()
      .sort((a, b) => a.display_order - b.display_order)
      .filter((item) => !q || item.name.toLowerCase().includes(q));
  }, [addons, query]);

  const columns: Column<PackageAddon>[] = [
    { id: "name", label: "Add-on" },
    { id: "icon", label: "Icon" },
    { id: "price_label", label: "Price label" },
    { id: "display_order", label: "Order", align: "center" },
    {
      id: "active",
      label: "Status",
      render: (row) => <Chip size="small" label={row.active ? "Active" : "Inactive"} color={row.active ? "success" : "default"} />,
    },
    {
      id: "actions",
      label: "Actions",
      align: "center",
      render: (row) => (
        <RowActions
          onEdit={() => {
            setSelected(row);
            setFormOpen(true);
          }}
          deleteLabel={row.name}
          onDelete={() => {
            deleteAddon(row.id);
            notify("Add-on deleted.");
          }}
        />
      ),
    },
  ];

  return (
    <AnimatedPage>
      <PageHeader
        title="Package Add-ons"
        subtitle="Enhance-your-package extras shown on every public event page."
        action={
          <Stack direction="row" spacing={1}>
            <Button component={Link} href="/offerings" variant="outlined">
              Website events
            </Button>
            <Button
              variant="contained"
              startIcon={<AddRoundedIcon />}
              onClick={() => {
                setSelected(null);
                setFormOpen(true);
              }}
            >
              Add add-on
            </Button>
          </Stack>
        }
      />

      <SearchField value={query} onChange={setQuery} placeholder="Search add-ons…" />
      <DataTable rows={visible} columns={columns} rowKey={(row) => row.id} resetKey={query} />

      <FormDialog
        open={formOpen}
        title={selected ? "Edit add-on" : "Add add-on"}
        fields={packageAddonFields}
        initialValues={
          selected
            ? { ...selected, active: selected.active ? "Active" : "Inactive" }
            : { icon: "Flight", display_order: addons.length + 1, active: "Active", price_label: "From ₹5,000" }
        }
        submitLabel={selected ? "Update add-on" : "Add add-on"}
        onClose={() => setFormOpen(false)}
        onSubmit={(values) => {
          const patch = {
            name: values.name,
            icon: values.icon,
            price_label: values.price_label,
            display_order: Number(values.display_order) || 1,
            active: values.active === "Active",
          };
          if (selected) {
            updateAddon(selected.id, patch);
            notify("Add-on updated.");
          } else {
            addAddon((id) => ({ id, ...patch }));
            notify("Add-on added.");
          }
          setFormOpen(false);
        }}
      />
    </AnimatedPage>
  );
}
