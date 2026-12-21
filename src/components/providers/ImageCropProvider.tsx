"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { ImageCropDialog } from "@/components/common/ImageCropDialog";

export interface ImageCropRequestOptions {
  aspect?: number;
  maxOutputWidth?: number;
}

interface PendingCrop {
  objectUrl: string;
  fileName: string;
  mimeType: string;
  options: ImageCropRequestOptions;
  resolve: (file: File | null) => void;
}

interface ImageCropContextValue {
  /** Opens crop UI; resolves with cropped file, original file (GIF), or null if cancelled. */
  cropFile: (file: File, options?: ImageCropRequestOptions) => Promise<File | null>;
}

const ImageCropContext = createContext<ImageCropContextValue | undefined>(undefined);

export function ImageCropProvider({ children }: { children: React.ReactNode }) {
  const [pending, setPending] = useState<PendingCrop | null>(null);
  const pendingRef = useRef(pending);
  pendingRef.current = pending;

  useEffect(
    () => () => {
      if (pendingRef.current?.objectUrl) {
        URL.revokeObjectURL(pendingRef.current.objectUrl);
      }
    },
    [],
  );

  const finish = useCallback((file: File | null) => {
    setPending((current) => {
      if (current?.objectUrl) URL.revokeObjectURL(current.objectUrl);
      current?.resolve(file);
      return null;
    });
  }, []);

  const cropFile = useCallback((file: File, options: ImageCropRequestOptions = {}) => {
    if (file.type === "image/gif") {
      return Promise.resolve(file);
    }
    return new Promise<File | null>((resolve) => {
      setPending((current) => {
        if (current?.objectUrl) URL.revokeObjectURL(current.objectUrl);
        return {
          objectUrl: URL.createObjectURL(file),
          fileName: file.name,
          mimeType: file.type || "image/jpeg",
          options,
          resolve,
        };
      });
    });
  }, []);

  const value = useMemo(() => ({ cropFile }), [cropFile]);

  return (
    <ImageCropContext.Provider value={value}>
      {children}
      <ImageCropDialog
        open={Boolean(pending)}
        imageSrc={pending?.objectUrl ?? null}
        fileName={pending?.fileName ?? "image.jpg"}
        mimeType={pending?.mimeType ?? "image/jpeg"}
        aspect={pending?.options.aspect}
        maxOutputWidth={pending?.options.maxOutputWidth ?? 1920}
        onClose={() => finish(null)}
        onConfirm={(file) => finish(file)}
      />
    </ImageCropContext.Provider>
  );
}

export function useImageCrop() {
  const ctx = useContext(ImageCropContext);
  if (!ctx) throw new Error("useImageCrop must be used within ImageCropProvider");
  return ctx;
}