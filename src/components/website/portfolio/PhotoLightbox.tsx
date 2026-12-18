"use client";

import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import IosShareRoundedIcon from "@mui/icons-material/IosShareRounded";
import NavigateBeforeRoundedIcon from "@mui/icons-material/NavigateBeforeRounded";
import NavigateNextRoundedIcon from "@mui/icons-material/NavigateNextRounded";
import ZoomInRoundedIcon from "@mui/icons-material/ZoomInRounded";
import Box from "@mui/material/Box";
import Dialog from "@mui/material/Dialog";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { PortfolioPhoto } from "@/types";
import { WatermarkedImage } from "@/components/website/WatermarkedMedia";
import { cream, ink, serif } from "@/components/website/portfolio/WebsiteChrome";

interface PhotoLightboxProps {
  photos: PortfolioPhoto[];
  index: number | null;
  onClose: () => void;
  onChange: (index: number) => void;
}

export function PhotoLightbox({ photos, index, onClose, onChange }: PhotoLightboxProps) {
  const open = index != null && index >= 0;
  const photo = open ? photos[index] : null;

  return (
    <Dialog
      fullScreen
      open={open}
      onClose={onClose}
      onContextMenu={(event) => event.preventDefault()}
      slotProps={{
        paper: {
          sx: { bgcolor: "#0B0B0B", color: "#fff", userSelect: "none" },
        },
      }}
    >
      {photo ? (
        <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
          <Stack direction="row" sx={{ px: 2, py: 1.5, alignItems: "center", justifyContent: "space-between" }}>
            <Typography sx={{ fontWeight: 700 }}>
              {(index ?? 0) + 1}/{photos.length}
            </Typography>
            <Stack direction="row" spacing={0.5}>
              <IconButton sx={{ color: "#fff" }} aria-label="Zoom">
                <ZoomInRoundedIcon />
              </IconButton>
              <IconButton
                sx={{ color: "#fff" }}
                aria-label="Share gallery page"
                onClick={() => {
                  if (typeof navigator !== "undefined" && navigator.share) {
                    void navigator.share({ title: "House of Memories", url: window.location.href });
                  }
                }}
              >
                <IosShareRoundedIcon />
              </IconButton>
              <IconButton sx={{ color: "#fff" }} onClick={onClose} aria-label="Close">
                <CloseRoundedIcon />
              </IconButton>
            </Stack>
          </Stack>

          <Box sx={{ flex: 1, position: "relative", display: "grid", placeItems: "center", px: { xs: 1, md: 8 } }}>
            <IconButton
              onClick={() => onChange(((index ?? 0) - 1 + photos.length) % photos.length)}
              sx={{ position: "absolute", left: { xs: 4, md: 16 }, color: cream, bgcolor: "rgba(255,255,255,0.08)" }}
            >
              <NavigateBeforeRoundedIcon />
            </IconButton>
            <WatermarkedImage
              src={photo.url}
              alt={photo.filename}
              fit="contain"
              denseWatermark
              sx={{ maxWidth: "100%", maxHeight: "70dvh", borderRadius: 1, mx: "auto" }}
            />
            <IconButton
              onClick={() => onChange(((index ?? 0) + 1) % photos.length)}
              sx={{ position: "absolute", right: { xs: 4, md: 16 }, color: cream, bgcolor: "rgba(255,255,255,0.08)" }}
            >
              <NavigateNextRoundedIcon />
            </IconButton>
          </Box>

          <Stack
            direction="row"
            spacing={1}
            className="hom-hide-scroll"
            sx={{
              px: 2,
              pb: 2,
              overflowX: "auto",
              justifyContent: "center",
            }}
          >
            {photos.map((item, i) => (
              <Box
                key={item.id}
                onClick={() => onChange(i)}
                sx={{
                  width: 72,
                  height: 54,
                  flexShrink: 0,
                  borderRadius: 1,
                  overflow: "hidden",
                  cursor: "pointer",
                  outline: i === index ? `2px solid ${cream}` : "2px solid transparent",
                  opacity: i === index ? 1 : 0.55,
                }}
              >
                <WatermarkedImage src={item.url} alt="" sx={{ width: "100%", height: "100%" }} />
              </Box>
            ))}
          </Stack>
          <Typography align="center" variant="body2" sx={{ pb: 2, color: "rgba(255,255,255,0.65)" }}>
            {photo.filename}
          </Typography>
        </Box>
      ) : null}
    </Dialog>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  copy,
}: {
  eyebrow?: string;
  title: string;
  copy?: string;
}) {
  return (
    <Box sx={{ textAlign: "center", mb: { xs: 3, md: 4 }, px: 1 }}>
      {eyebrow ? (
        <Typography sx={{ letterSpacing: "0.2em", textTransform: "uppercase", fontSize: 12, color: "text.secondary", mb: 1 }}>
          {eyebrow}
        </Typography>
      ) : null}
      <Typography sx={{ fontFamily: serif, fontSize: { xs: 30, md: 44 }, fontWeight: 600, color: ink, lineHeight: 1.1 }}>
        {title}
      </Typography>
      {copy ? (
        <Typography color="text.secondary" sx={{ mt: 1.25, maxWidth: 560, mx: "auto" }}>
          {copy}
        </Typography>
      ) : null}
    </Box>
  );
}
