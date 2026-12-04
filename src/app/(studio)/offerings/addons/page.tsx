"use client";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { DataTable } from "@/components/common/DataTable";
import { FormDialog } from "@/components/common/FormDialog";
import { PageHeader } from "@/components/common/PageHeader";
import { RowActions } from "@/components/common/RowActions";
import { SearchField } from "@/components/common/SearchField";
import { StatusChip } from "@/components/common/StatusChip";
import { StatusDialog } from "@/components/common/StatusDialog";
import { useFeedback } from "@/components/providers/FeedbackProvider";
import { usePackageOfferings } from "@/components/providers/PackageOfferingsProvider";
import { ACTIVE_STATUSES, packageAddonFields } from "@/data/forms";
import type { Column, PackageAddon } from "@/types";

export default function OfferingsAddonsPage() {
  const { notify } = useFeedback();
  const { addons, refresh, addAddon, updateAddon, deleteAddon } = usePackageOfferings();
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [selected, setSelected] = useState<PackageAddon | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return addons
      .slice()
      .sort((a, b) => a.display_order - b.display_order)
      .filter((item) => !q || `${item.name} ${item.price_label}`.toLowerCase().includes(q));
  }, [addons, query]);

  const columns: Column<PackageAddon>[] = [
    { id: "name", label: "Add-on" },
    { id: "icon", label: "Icon" },
    { id: "price_label", label: "Price label" },
    { id: "display_order", label: "Order", align: "center" },
    {
      id: "active",
      label: "Status",
      render: (row) => <StatusChip label={row.active ? "Active" : "Inactive"} />,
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
          onStatus={() => {
            setSelected(row);
            setStatusOpen(true);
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
        subtitle="These active add-ons appear on public package pages and in the booking Add-on package field."
        onRefresh={async () => {
          await refresh();
          notify("Add-ons refreshed.");
        }}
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

      <StatusDialog
        open={statusOpen}
        value={selected?.active ? "Active" : "Inactive"}
        options={ACTIVE_STATUSES}
        onClose={() => setStatusOpen(false)}
        onSave={(status) => {
          if (selected) {
            updateAddon(selected.id, { active: status === "Active" });
            notify(
              status === "Active"
                ? "Add-on set to Active. It will show in bookings and on the website."
                : "Add-on set to Inactive. It is hidden from bookings and the website.",
            );
          }
          setStatusOpen(false);
        }}
      />
    </AnimatedPage>
  );
}
