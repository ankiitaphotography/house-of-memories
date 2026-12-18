import sharp from "sharp";

const BRAND = "House of Memories";

function watermarkSvg(width: number, height: number) {
  const fontSize = Math.max(14, Math.round(Math.min(width, height) * 0.032));
  const pad = Math.max(12, Math.round(fontSize * 0.85));
  const x = width - pad;
  const y = height - pad;

  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <text x="${x}" y="${y}" text-anchor="end" font-family="Georgia, 'Times New Roman', serif"
    font-size="${fontSize}" font-weight="700" fill="#ffffff" fill-opacity="0.88"
    stroke="#000000" stroke-opacity="0.4" stroke-width="1.2" paint-order="stroke">${BRAND}</text>
</svg>`);
}

/** Burns a single corner watermark into raster uploads (portfolio & site media). */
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