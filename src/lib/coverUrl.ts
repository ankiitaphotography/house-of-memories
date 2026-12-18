/** Stock URLs from early seeds — treated as no cover so uploads / watermark show instead. */
export function displayCoverUrl(cover: string | undefined): string {
  const value = (cover ?? "").trim();
  if (!value) return "";
  if (/images\.unsplash\.com/i.test(value)) return "";
  return value;
}