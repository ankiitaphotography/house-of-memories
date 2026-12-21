export type CropPixels = { x: number; y: number; width: number; height: number };

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load image"));
    img.src = src;
  });
}

/** Draw cropped region to a blob, optionally downscale so width ≤ maxOutputWidth. */
export async function getCroppedImageBlob(
  imageSrc: string,
  crop: CropPixels,
  options?: { maxOutputWidth?: number; mimeType?: string; quality?: number },
): Promise<Blob> {
  const maxOutputWidth = options?.maxOutputWidth ?? 1920;
  const mimeType = options?.mimeType ?? "image/jpeg";
  const quality = options?.quality ?? 0.9;

  const image = await loadImage(imageSrc);
  const scale = crop.width > maxOutputWidth ? maxOutputWidth / crop.width : 1;
  const width = Math.max(1, Math.round(crop.width * scale));
  const height = Math.max(1, Math.round(crop.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");

  ctx.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, width, height);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not export image"))),
      mimeType,
      quality,
    );
  });
}

export function blobToFile(blob: Blob, fileName: string) {
  return new File([blob], fileName, { type: blob.type });
}

export function outputMimeForUpload(sourceType: string) {
  if (sourceType === "image/png") return "image/png";
  if (sourceType === "image/webp") return "image/webp";
  return "image/jpeg";
}

export function outputNameForUpload(originalName: string, mime: string) {
  const base = originalName.replace(/\.[^.]+$/, "") || "image";
  if (mime === "image/png") return `${base}.png`;
  if (mime === "image/webp") return `${base}.webp`;
  return `${base}.jpg`;
}