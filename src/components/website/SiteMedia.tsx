"use client";

import Box from "@mui/material/Box";
import { useEffect, useState, type ReactNode } from "react";

const FALLBACK_BG = "#D9D1C4";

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

function EmptyPlate({ sx }: { sx?: object }) {
  return (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        minHeight: 72,
        bgcolor: FALLBACK_BG,
        ...sx,
      }}
    />
  );
}

/** Marketing / packages / studio previews — no watermark. */
export function SiteImage({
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
    <Box sx={{ position: "relative", overflow: "hidden", ...sx }}>
      {showFallback ? (
        <EmptyPlate sx={{ minHeight: "100%" }} />
      ) : (
        <Box
          component="img"
          src={src}
          alt={alt}
          onError={() => setImgError(true)}
          sx={{ width: "100%", height: "100%", objectFit: fit, display: "block" }}
        />
      )}
    </Box>
  );
}

export function SiteCover({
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
      sx={{
        position: "relative",
        overflow: "hidden",
        bgcolor: showFallback ? FALLBACK_BG : undefined,
        backgroundImage: showFallback ? "none" : `url(${src})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        ...sx,
      }}
    >
      {children ? <Box sx={{ position: "relative", zIndex: 1 }}>{children}</Box> : null}
    </Box>
  );
}