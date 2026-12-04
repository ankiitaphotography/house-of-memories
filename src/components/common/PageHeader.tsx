"use client";

import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useState } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  onRefresh?: () => void | Promise<void>;
}

export function PageHeader({ title, subtitle, action, onRefresh }: PageHeaderProps) {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (!onRefresh || refreshing) return;
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: { xs: "stretch", sm: "center" },
        justifyContent: "space-between",
        gap: 1.5,
        flexDirection: { xs: "column", sm: "row" },
        mb: { xs: 2, md: 3 },
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontWeight: 800, letterSpacing: "-0.03em", fontSize: { xs: 22, md: 26 } }}>
          {title}
        </Typography>
        {subtitle ? (
          <Typography color="text.secondary" sx={{ mt: 0.5, fontSize: { xs: 13, sm: 14 } }}>
            {subtitle}
          </Typography>
        ) : null}
      </Box>
      {action || onRefresh ? (
        <Stack
          direction="row"
          spacing={1}
          useFlexGap
          sx={{
            flexShrink: 0,
            alignItems: "center",
            flexWrap: "wrap",
            justifyContent: { xs: "stretch", sm: "flex-end" },
            "& .MuiButton-root": {
              width: { xs: "100%", sm: "auto" },
            },
          }}
        >
          {onRefresh ? (
            <Tooltip title="Refresh data">
              <span>
                <IconButton
                  aria-label="Refresh data"
                  onClick={() => void handleRefresh()}
                  disabled={refreshing}
                  sx={{
                    border: "1px solid",
                    borderColor: "divider",
                    bgcolor: "background.paper",
                    width: { xs: 40, sm: 40 },
                    height: 40,
                    flexShrink: 0,
                  }}
                >
                  <RefreshRoundedIcon
                    sx={{
                      animation: refreshing ? "hom-spin 0.8s linear infinite" : "none",
                      "@keyframes hom-spin": {
                        from: { transform: "rotate(0deg)" },
                        to: { transform: "rotate(360deg)" },
                      },
                    }}
                  />
                </IconButton>
              </span>
            </Tooltip>
          ) : null}
          {action}
        </Stack>
      ) : null}
    </Box>
  );
}
