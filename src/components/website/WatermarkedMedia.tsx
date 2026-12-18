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

const patternSvg = encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='260' height='140' viewBox='0 0 260 140'><text x='8' y='72' transform='rotate(-24 48 72)' font-family='Georgia,serif' font-size='20' font-weight='600' fill='%23141414' fill-opacity='0.2'>${BRAND}</text></svg>`,
);

const patternSvgLight = encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='260' height='140' viewBox='0 0 260 140'><text x='8' y='72' transform='rotate(-24 48 72)' font-family='Georgia,serif' font-size='20' font-weight='600' fill='white' fill-opacity='0.55'>${BRAND}</text></svg>`,
);

/** Visible overlay on top of photos; `standalone` = no photo loaded (watermark plate only). */
export function WatermarkOverlay({
  dense = false,
  standalone = false,
}: {
  dense?: boolean;
  standalone?: boolean;
}) {
  return (
    <>
      <Box
        aria-hidden
        sx={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 1,
          opacity: standalone ? 1 : dense ? 0.42 : 0.36,
          backgroundImage: `url("data:image/svg+xml,${standalone ? patternSvg : patternSvgLight}")`,
          backgroundRepeat: "repeat",
        }}
      />
      {standalone ? (
        <Typography
          aria-hidden
          sx={{
            position: "absolute",
            inset: 0,
            zIndex: 2,
            pointerEvents: "none",
            display: "grid",
            placeItems: "center",
            px: 2,
            textAlign: "center",
            fontFamily: serif,
            fontSize: { xs: 18, sm: 22 },
            fontWeight: 700,
            color: "rgba(20,20,20,0.55)",
            letterSpacing: "0.06em",
          }}
        >
          {BRAND}
        </Typography>
      ) : (
        <Typography
          aria-hidden
          sx={{
            position: "absolute",
            right: 10,
            bottom: 10,
            zIndex: 2,
            pointerEvents: "none",
            fontFamily: serif,
            fontSize: { xs: 11, sm: 13 },
            fontWeight: 700,
            color: "rgba(255,255,255,0.92)",
            textShadow: "0 1px 4px rgba(0,0,0,0.55)",
            letterSpacing: "0.04em",
          }}
        >
          {BRAND}
        </Typography>
      )}
    </>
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