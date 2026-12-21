"use client";

import CloudUploadRoundedIcon from "@mui/icons-material/CloudUploadRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import FormHelperText from "@mui/material/FormHelperText";
import LinearProgress from "@mui/material/LinearProgress";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useRef, useState } from "react";
import { CoverPreview } from "@/components/common/CoverPreview";
import { useImageCrop } from "@/components/providers/ImageCropProvider";
import { displayCoverUrl } from "@/lib/coverUrl";
import { uploadImageFile } from "@/lib/uploadImage";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  helperText?: string;
  errorText?: string;
  required?: boolean;
  disabled?: boolean;
  previewHeight?: number;
  /** When true, server burns centered watermark into uploaded file (portfolio gallery only). */
  portfolioWatermark?: boolean;
  enableCrop?: boolean;
  cropAspect?: number;
  maxOutputWidth?: number;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  helperText,
  errorText,
  required,
  disabled,
  previewHeight = 140,
  portfolioWatermark = false,
  enableCrop = true,
  cropAspect,
  maxOutputWidth = 1920,
}: ImageUploadFieldProps) {
  const { cropFile } = useImageCrop();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const shownError = error || errorText || "";

  const uploadFile = async (file: File) => {
    setError("");
    setUploading(true);
    try {
      let toUpload = file;
      if (enableCrop) {
        const cropped = await cropFile(file, { aspect: cropAspect, maxOutputWidth });
        if (!cropped) return;
        toUpload = cropped;
      }
      const url = await uploadImageFile(toUpload, { portfolioWatermark });
      onChange(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <Box>
      <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.75 }}>
        {label}
        {required ? " *" : ""}
      </Typography>
      <CoverPreview
        src={displayCoverUrl(value)}
        sx={{
          height: previewHeight,
          borderRadius: 2,
          mb: 1.25,
          border: "1px solid",
          borderColor: shownError ? "error.main" : "divider",
        }}
      />
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        hidden
        disabled={disabled || uploading}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void uploadFile(file);
        }}
      />
      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap", alignItems: "center" }}>
        <Button
          size="small"
          variant="outlined"
          startIcon={<CloudUploadRoundedIcon />}
          disabled={disabled || uploading}
          onClick={() => inputRef.current?.click()}
        >
          {value ? "Replace image" : "Upload image"}
        </Button>
        {uploading ? (
          <Typography variant="caption" color="text.secondary">
            Uploading…
          </Typography>
        ) : null}
      </Stack>
      {uploading ? <LinearProgress sx={{ mt: 1, borderRadius: 99 }} /> : null}
      {shownError || helperText ? (
        <FormHelperText error={Boolean(shownError)}>
          {shownError || helperText}
          {!shownError && enableCrop ? " You can crop and resize after choosing a file." : null}
        </FormHelperText>
      ) : enableCrop && !shownError ? (
        <FormHelperText>You can crop and resize after choosing a file.</FormHelperText>
      ) : null}
    </Box>
  );
}
