"use client";

import CloudUploadRoundedIcon from "@mui/icons-material/CloudUploadRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import FormHelperText from "@mui/material/FormHelperText";
import LinearProgress from "@mui/material/LinearProgress";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useRef, useState } from "react";
import { apiUrl } from "@/lib/api";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  helperText?: string;
  errorText?: string;
  required?: boolean;
  disabled?: boolean;
  previewHeight?: number;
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
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const shownError = error || errorText || "";

  const uploadFile = async (file: File) => {
    setError("");
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch(apiUrl("/upload"), { method: "POST", body });
      const payload = (await response.json().catch(() => null)) as { url?: string; error?: string } | null;
      if (!response.ok || !payload?.url) {
        throw new Error(payload?.error || "Upload failed");
      }
      onChange(payload.url);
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
      <Box
        sx={{
          height: previewHeight,
          borderRadius: 2,
          mb: 1.25,
          bgcolor: "#E5E7EB",
          backgroundImage: value ? `url(${value})` : "none",
          backgroundSize: "cover",
          backgroundPosition: "center",
          border: "1px solid",
          borderColor: shownError ? "error.main" : "divider",
        }}
        role="img"
        aria-label={label}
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
        <FormHelperText error={Boolean(shownError)}>{shownError || helperText}</FormHelperText>
      ) : null}
    </Box>
  );
}
