"use client";

import { SiteCover } from "@/components/website/SiteMedia";
import { displayCoverUrl } from "@/lib/coverUrl";

/** Studio / admin cover preview — no watermark. */
export function CoverPreview({
  src,
  sx,
  className,
  onClick,
}: {
  src?: string;
  sx?: object;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <SiteCover
      src={displayCoverUrl(src)}
      sx={sx}
      className={className}
      onClick={onClick}
    />
  );
}