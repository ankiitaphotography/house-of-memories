"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { PageHeader } from "@/components/common/PageHeader";
import { SurfaceCard } from "@/components/common/SurfaceCard";
import { useFeedback } from "@/components/providers/FeedbackProvider";

export default function SettingsPage() {
  const { notify } = useFeedback();

  const save = () => notify("Design preview — studio settings will persist to MySQL later.");

  return (
    <AnimatedPage>
      <PageHeader title="Settings" subtitle="Studio profile and preferences. Values are dummy for design only." />
      <Grid container spacing={2.2}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <SurfaceCard>
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 2.5 }}>
              Studio profile
            </Typography>
            <Stack spacing={2}>
              <TextField label="Studio name" defaultValue="House of Memories" fullWidth />
              <TextField label="Owner email" defaultValue="admin@houseofmemories.com" fullWidth />
              <TextField label="Phone" defaultValue="+91 98765 00000" fullWidth />
              <TextField label="City" defaultValue="Mumbai" fullWidth />
              <TextField
                label="Currency"
                defaultValue="INR"
                select
                fullWidth
              >
                <MenuItem value="INR">INR · Indian Rupee</MenuItem>
                <MenuItem value="USD">USD · US Dollar</MenuItem>
              </TextField>
              <TextField
                label="About"
                defaultValue="A boutique photography studio capturing weddings, portraits, and the little moments in between."
                multiline
                minRows={3}
                fullWidth
              />
              <Box>
                <Button variant="contained" onClick={save}>
                  Save profile
                </Button>
              </Box>
            </Stack>
          </SurfaceCard>
        </Grid>
        <Grid size={{ xs: 12, lg: 5 }}>
          <SurfaceCard>
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 2.5 }}>
              Notifications
            </Typography>
            <Stack spacing={1.5}>
              {[
                ["Booking alerts", "Email the studio when a new enquiry arrives"],
                ["Payment reminders", "Notify when invoices are overdue"],
                ["Delivery due dates", "Ping editors 48 hours before delivery"],
                ["Team assignments", "Message assigned members on new shoots"],
              ].map(([title, copy]) => (
                <Stack key={title} direction="row" spacing={2} sx={{ alignItems: "center", justifyContent: "space-between" }}>
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {copy}
                    </Typography>
                  </Box>
                  <Switch defaultChecked onChange={save} />
                </Stack>
              ))}
            </Stack>
          </SurfaceCard>
        </Grid>
      </Grid>
    </AnimatedPage>
  );
}
