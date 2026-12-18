"use client";

import { WatermarkedCover } from "@/components/website/WatermarkedMedia";
import { displayCoverUrl } from "@/lib/coverUrl";

/** Category / event cover — uploaded image only; otherwise single watermark plate. */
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
    <WatermarkedCover
      src={displayCoverUrl(src)}
      sx={sx}
      className={className}
      onClick={onClick}
    />
  );
}