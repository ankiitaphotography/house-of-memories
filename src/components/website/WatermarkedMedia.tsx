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

/** One watermark per image — bottom-right on photos; centered when the image is missing. */
export function WatermarkOverlay({ standalone = false }: { dense?: boolean; standalone?: boolean }) {
  return (
    <Typography
      aria-hidden
      sx={{
        position: "absolute",
        zIndex: 2,
        pointerEvents: "none",
        fontFamily: serif,
        fontWeight: 700,
        letterSpacing: "0.04em",
        ...(standalone
          ? {
              inset: 0,
              display: "grid",
              placeItems: "center",
              px: 2,
              textAlign: "center",
              fontSize: { xs: 18, sm: 22 },
              color: "rgba(20,20,20,0.5)",
            }
          : {
              right: 10,
              bottom: 10,
              fontSize: { xs: 11, sm: 13 },
              color: "rgba(255,255,255,0.92)",
              textShadow: "0 1px 4px rgba(0,0,0,0.55)",
            }),
      }}
    >
      {BRAND}
    </Typography>
  );
}

function WatermarkOnlyPlate({ dense, sx }: { dense?: boolean; sx?: object }) {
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
      <WatermarkOverlay dense={dense} standalone />
    </Box>
  );
}

export function WatermarkedImage({
  src,
  alt,
  sx,
  fit = "cover",
  denseWatermark = false,
}: {
  src: string;
  alt: string;
  sx?: object;
  fit?: "cover" | "contain";
  denseWatermark?: boolean;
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
        <WatermarkOnlyPlate dense={denseWatermark} sx={{ minHeight: "100%" }} />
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
          <WatermarkOverlay dense={denseWatermark} />
        </>
      )}
    </Box>
  );
}

/** Full-bleed background image with watermark (cards, heroes). */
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
      <WatermarkOverlay standalone={showFallback} />
      {children ? <Box sx={{ position: "relative", zIndex: 3 }}>{children}</Box> : null}
    </Box>
  );
}