"use client";

import { useCallback, useEffect, useState } from "react";
import { putPresignedFile, uploadsApi } from "@/features/uploads/api";
import type { Outgoing } from "./use-chat";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;

export const IMAGE_ACCEPT = ALLOWED_IMAGE_TYPES.join(",");

/** A picked photo: preview, upload in three steps, then hand over the message to send. */
export function useImageAttachment(send: (message: Outgoing) => void) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const clear = useCallback(() => {
    setFile(null);
    setPreview(null);
    setProgress(null);
    setError(null);
  }, []);

  const pick = (picked: File) => {
    if (!ALLOWED_IMAGE_TYPES.includes(picked.type)) {
      setError("Only JPG, PNG and WebP photos can be sent.");
      return;
    }
    if (picked.size > MAX_IMAGE_SIZE_BYTES) {
      setError("That photo is over 10 MB. Pick a smaller one.");
      return;
    }
    setError(null);
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
  };

  const upload = async () => {
    if (!file) return;
    try {
      setError(null);
      setProgress(5);
      const presigned = await uploadsApi.presign(file);
      setProgress(20);
      await putPresignedFile(file, presigned, (pct) => setProgress(20 + Math.round(pct * 0.6)));
      setProgress(85);
      const done = await uploadsApi.complete(presigned.uploadId);
      send({
        type: "IMAGE",
        content: "Sent an image",
        attachment: { key: done.key, url: done.publicUrl || undefined, mimeType: done.mimeType, sizeBytes: file.size },
      });
      clear();
    } catch {
      setError("The photo did not upload. Check your connection and send it again.");
      setProgress(null);
    }
  };

  return { file, preview, progress, error, pick, upload, clear, setError };
}
