"use client";

import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import PlayCircleOutlineRoundedIcon from "@mui/icons-material/PlayCircleOutlineRounded";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { useMemo, useState } from "react";
import { WatermarkedImage } from "@/components/website/WatermarkedMedia";
import { parseVideoEmbed } from "@/lib/videoEmbed";
import type { WebsiteHomeService } from "@/types";

export function ServiceMediaCard({ item }: { item: WebsiteHomeService }) {
  const embedUrl = useMemo(() => parseVideoEmbed(item.video_url), [item.video_url]);
  const [playing, setPlaying] = useState(false);

  return (
    <Box
      sx={{
        position: "relative",
        height: { xs: 220, md: 240 },
        borderRadius: 1,
        overflow: "hidden",
        transition: "transform 280ms ease",
        "&:hover": { transform: playing ? "none" : "translateY(-4px)" },
      }}
    >
      {playing && embedUrl ? (
        <Box sx={{ position: "absolute", inset: 0, zIndex: 2, bgcolor: "#000" }}>
          <Box
            component="iframe"
            src={embedUrl}
            title={item.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            sx={{ border: 0, width: "100%", height: "100%", display: "block" }}
          />
          <IconButton
            onClick={() => setPlaying(false)}
            aria-label="Close video"
            sx={{
              position: "absolute",
              top: 6,
              right: 6,
              color: "#fff",
              bgcolor: "rgba(0,0,0,0.45)",
              "&:hover": { bgcolor: "rgba(0,0,0,0.65)" },
            }}
          >
            <CloseRoundedIcon />
          </IconButton>
        </Box>
      ) : (
        <>
          <WatermarkedImage src={item.image} alt={item.title} sx={{ width: "100%", height: "100%" }} />
          {embedUrl ? (
            <IconButton
              onClick={() => setPlaying(true)}
              aria-label={`Play ${item.title}`}
              sx={{
                position: "absolute",
                top: 8,
                right: 8,
                color: "#fff",
                zIndex: 4,
                "&:hover": { bgcolor: "rgba(255,255,255,0.12)" },
              }}
            >
              <PlayCircleOutlineRoundedIcon sx={{ fontSize: 40 }} />
            </IconButton>
          ) : null}
        </>
      )}

      <Box
        sx={{
          position: "absolute",
          inset: "auto 0 0",
          zIndex: 3,
          p: 2,
          background: "linear-gradient(transparent, rgba(0,0,0,0.7))",
          color: "#fff",
          pointerEvents: "none",
        }}
      >
        <Typography sx={{ fontWeight: 800 }}>{item.title}</Typography>
        <Typography variant="body2" sx={{ opacity: 0.86 }}>
          {item.copy}
        </Typography>
      </Box>
    </Box>
  );
}