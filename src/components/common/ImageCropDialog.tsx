"use client";

import "react-easy-crop/react-easy-crop.css";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Slider from "@mui/material/Slider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useCallback, useEffect, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import {
  blobToFile,
  getCroppedImageBlob,
  outputMimeForUpload,
  outputNameForUpload,
} from "@/lib/imageCrop";

export interface ImageCropDialogProps {
  open: boolean;
  imageSrc: string | null;
  fileName: string;
  mimeType: string;
  aspect?: number;
  maxOutputWidth?: number;
  onClose: () => void;
  onConfirm: (file: File) => void;
}

export function ImageCropDialog({
  open,
  imageSrc,
  fileName,
  mimeType,
  aspect,
  maxOutputWidth = 1920,
  onClose,
  onConfirm,
}: ImageCropDialogProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
  }, [open, imageSrc]);

  const onCropComplete = useCallback((_: Area, pixels: Area) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const handleConfirm = async () => {
    if (!imageSrc || !croppedAreaPixels) return;
    setBusy(true);
    try {
      const outMime = outputMimeForUpload(mimeType);
      const blob = await getCroppedImageBlob(imageSrc, croppedAreaPixels, {
        maxOutputWidth,
        mimeType: outMime,
      });
      onConfirm(blobToFile(blob, outputNameForUpload(fileName, outMime)));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth disableScrollLock>
      <DialogTitle sx={{ fontWeight: 800 }}>Crop & resize image</DialogTitle>
      <DialogContent sx={{ pt: 0 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Drag to reposition, use the slider to zoom. Only the selected area is uploaded.
        </Typography>
        <Box
          sx={{
            position: "relative",
            width: "100%",
            height: { xs: 280, sm: 360 },
            bgcolor: "#111",
            borderRadius: 2,
            overflow: "hidden",
          }}
        >
          {imageSrc ? (
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              aspect={aspect}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
            />
          ) : null}
        </Box>
        <Stack spacing={1} sx={{ mt: 2 }}>
          <Typography variant="caption" color="text.secondary">
            Zoom
          </Typography>
          <Slider
            size="small"
            value={zoom}
            min={1}
            max={3}
            step={0.05}
            onChange={(_, value) => setZoom(value as number)}
          />
          <Typography variant="caption" color="text.secondary">
            Output is resized to max {maxOutputWidth}px wide for faster loading.
          </Typography>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={busy}>
          Cancel
        </Button>
        <Button variant="contained" onClick={() => void handleConfirm()} disabled={busy || !croppedAreaPixels}>
          {busy ? "Processing…" : "Upload selection"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}