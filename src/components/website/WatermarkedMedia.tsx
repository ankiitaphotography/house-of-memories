"use client";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { useEffect, useState, type ReactNode } from "react";

const BRAND = "House of Memories";
const serif = "var(--font-serif), Georgia, serif";
const FALLBACK_BG = "#D9D1C4";

const protectMediaSx = {
  userSelect: "none",
  WebkitUserSelect: "none",
  WebkitTouchCallout: "none",
} as const;

function blockSaveAttempt(event: React.SyntheticEvent) {
  event.preventDefault();
}

function hasImageSrc(src: string | undefined) {
  return Boolean(src?.trim());
}

function useImageLoadState(src: string) {
  const [failed, setFailed] = useState(() => !hasImageSrc(src));

  useEffect(() => {
    if (!hasImageSrc(src)) {
      setFailed(true);
      return;
    }
    setFailed(false);
    const probe = new Image();
    probe.onload = () => setFailed(false);
    probe.onerror = () => setFailed(true);
    probe.src = src;
    return () => {
      probe.onload = null;
      probe.onerror = null;
    };
  }, [src]);

  return failed;
}

/** Single centered watermark — portfolio / stories only. */
export function WatermarkOverlay({ muted = false }: { muted?: boolean }) {
  return (
    <Typography
      aria-hidden
      sx={{
        position: "absolute",
        inset: 0,
        zIndex: 2,
        display: "grid",
        placeItems: "center",
        pointerEvents: "none",
        fontFamily: serif,
        fontWeight: 700,
        letterSpacing: "0.04em",
        textAlign: "center",
        px: 2,
        fontSize: { xs: 16, sm: 20, md: 24 },
        color: muted ? "rgba(20,20,20,0.45)" : "rgba(255,255,255,0.9)",
        textShadow: muted ? "none" : "0 2px 8px rgba(0,0,0,0.45)",
      }}
    >
      {BRAND}
    </Typography>
  );
}

function WatermarkOnlyPlate({ sx }: { sx?: object }) {
  return (
    <Box
      sx={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: 72,
        bgcolor: FALLBACK_BG,
        ...sx,
      }}
    >
      <WatermarkOverlay muted />
    </Box>
  );
}

export function WatermarkedImage({
  src,
  alt,
  sx,
  fit = "cover",
}: {
  src: string;
  alt: string;
  sx?: object;
  fit?: "cover" | "contain";
}) {
  const broken = useImageLoadState(src);
  const [imgError, setImgError] = useState(false);
  const showFallback = broken || imgError || !hasImageSrc(src);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  return (
    <Box
      sx={{ position: "relative", overflow: "hidden", ...protectMediaSx, ...sx }}
      onContextMenu={blockSaveAttempt}
      onDragStart={blockSaveAttempt}
    >
      {showFallback ? (
        <WatermarkOnlyPlate sx={{ minHeight: "100%" }} />
      ) : (
        <>
          <Box
            component="img"
            src={src}
            alt={alt}
            draggable={false}
            onError={() => setImgError(true)}
            sx={{ width: "100%", height: "100%", objectFit: fit, display: "block", pointerEvents: "none" }}
          />
          <WatermarkOverlay />
        </>
      )}
    </Box>
  );
}

/** Full-bleed background — portfolio stories; one centered watermark. */
export function WatermarkedCover({
  src,
  sx,
  className,
  children,
  onClick,
}: {
  src: string;
  sx?: object;
  className?: string;
  children?: ReactNode;
  onClick?: () => void;
}) {
  const broken = useImageLoadState(src);
  const showFallback = broken || !hasImageSrc(src);

  return (
    <Box
      className={className}
      onClick={onClick}
      onContextMenu={blockSaveAttempt}
      onDragStart={blockSaveAttempt}
      sx={{
        position: "relative",
        overflow: "hidden",
        bgcolor: showFallback ? FALLBACK_BG : undefined,
        backgroundImage: showFallback ? "none" : `url(${src})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        ...protectMediaSx,
        ...sx,
      }}
    >
      <WatermarkOverlay muted={showFallback} />
      {children ? <Box sx={{ position: "relative", zIndex: 3 }}>{children}</Box> : null}
    </Box>
  );
}