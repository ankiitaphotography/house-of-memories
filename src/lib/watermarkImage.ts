import sharp from "sharp";

const BRAND = "House of Memories";

function watermarkSvg(width: number, height: number) {
  const tile = Math.max(220, Math.round(Math.min(width, height) * 0.45));
  const fontSize = Math.max(16, Math.round(tile * 0.11));
  const cornerSize = Math.max(14, Math.round(Math.min(width, height) * 0.035));

  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <defs>
    <pattern id="hom" width="${tile}" height="${Math.round(tile * 0.55)}" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
      <text x="0" y="${fontSize}" font-family="Georgia, 'Times New Roman', serif" font-size="${fontSize}" font-weight="600"
        fill="#ffffff" fill-opacity="0.32">${BRAND}</text>
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="url(#hom)"/>
  <text x="${width - 16}" y="${height - 16}" text-anchor="end" font-family="Georgia, 'Times New Roman', serif"
    font-size="${cornerSize}" font-weight="700" fill="#ffffff" fill-opacity="0.9"
    stroke="#000000" stroke-opacity="0.35" stroke-width="1" paint-order="stroke">${BRAND}</text>
</svg>`);
}

/** Burns a repeating + corner watermark into raster uploads (portfolio & site media). */
export async function watermarkImageBuffer(bytes: Buffer, mime: string): Promise<Buffer> {
  if (mime === "image/gif") return bytes;

  try {
    const pipeline = sharp(bytes, { failOn: "none" });
    const meta = await pipeline.metadata();
    const width = meta.width ?? 0;
    const height = meta.height ?? 0;
    if (width < 80 || height < 80) return bytes;

    const overlay = watermarkSvg(width, height);
    const composited = pipeline.composite([{ input: overlay, top: 0, left: 0 }]);

    if (mime === "image/png") {
      return composited.png({ compressionLevel: 8 }).toBuffer();
    }
    if (mime === "image/webp") {
      return composited.webp({ quality: 88 }).toBuffer();
    }
    return composited.jpeg({ quality: 88, mozjpeg: true }).toBuffer();
  } catch {
    return bytes;
  }
}