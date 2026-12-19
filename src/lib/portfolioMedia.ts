import { displayCoverUrl } from "@/lib/coverUrl";
import type { PortfolioEntry, PortfolioSection } from "@/types";

export function firstPhotoUrl(section: Pick<PortfolioSection, "photos">) {
  return section.photos.find((photo) => photo.url?.trim())?.url?.trim() ?? "";
}

/** Same fallback as studio previews: section cover, else first uploaded photo. */
export function sectionDisplayCover(section: Pick<PortfolioSection, "cover" | "photos">) {
  const cover = displayCoverUrl(section.cover);
  if (cover) return cover;
  return displayCoverUrl(firstPhotoUrl(section));
}

/** Story hero / list thumbnail — only the cover chosen in studio (no auto-pick from albums). */
export function entryChosenCover(entry: Pick<PortfolioEntry, "cover">) {
  return displayCoverUrl(entry.cover);
}