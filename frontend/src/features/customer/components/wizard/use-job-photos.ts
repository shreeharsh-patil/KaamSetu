"use client";

import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { putPresignedFile, uploadsApi } from "@/features/uploads/api";
import type { JobCreationFormState } from "@/features/jobs/types";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGES = 5;

export interface PhotoItem {
  id: string;
  file?: File;
  previewUrl?: string;
  uploadId?: string;
  key?: string;
  progress: number;
  status: "uploading" | "complete" | "error";
}

export function useJobPhotos(
  form: JobCreationFormState,
  setForm: Dispatch<SetStateAction<JobCreationFormState>>
) {
  const [uploads, setUploads] = useState<PhotoItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const previewUrls = useRef(new Set<string>());

  useEffect(() => {
    const urls = previewUrls.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const update = (id: string, changes: Partial<PhotoItem>) =>
    setUploads((items) => items.map((item) => (item.id === id ? { ...item, ...changes } : item)));

  const upload = async (id: string, file: File) => {
    let uploadId: string | undefined;
    update(id, { status: "uploading", progress: 0 });
    try {
      const presigned = await uploadsApi.presign(file);
      uploadId = presigned.uploadId;
      update(id, { uploadId });
      await putPresignedFile(file, presigned, (progress) => update(id, { progress }));
      const done = await uploadsApi.complete(presigned.uploadId);
      update(id, { key: done.key, progress: 100, status: "complete" });
      setForm((value) => ({ ...value, images: [...value.images, { key: done.key, mimeType: done.mimeType }] }));
    } catch {
      if (uploadId) {
        try { await uploadsApi.remove(uploadId); } catch { /* cleanup is best effort */ }
      }
      update(id, { status: "error" });
    }
  };

  // Photos restored from a draft have no local preview any more.
  const restored: PhotoItem[] = form.images
    .filter((image) => !uploads.some((item) => item.key === image.key))
    .map((image) => ({ id: image.key, key: image.key, progress: 100, status: "complete" }));
  const photos = [...restored, ...uploads];

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const files = Array.from(list).slice(0, MAX_IMAGES - photos.length);
    const invalid = files.some((file) => !ALLOWED_IMAGE_TYPES.has(file.type) || file.size > MAX_IMAGE_BYTES);
    if (invalid) {
      setError("Use JPG, PNG or WebP photos, each 5 MB or smaller.");
      return;
    }
    setError(null);
    const items = files.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      previewUrls.current.add(previewUrl);
      return { id: previewUrl, file, previewUrl, progress: 0, status: "uploading" as const };
    });
    setUploads((current) => [...current, ...items]);
    items.forEach((item) => void upload(item.id, item.file));
  };

  const retry = (item: PhotoItem) => {
    if (item.file) void upload(item.id, item.file);
  };

  const remove = async (item: PhotoItem) => {
    if (item.previewUrl) {
      URL.revokeObjectURL(item.previewUrl);
      previewUrls.current.delete(item.previewUrl);
    }
    setUploads((items) => items.filter((value) => value.id !== item.id));
    if (item.key) setForm((value) => ({ ...value, images: value.images.filter((image) => image.key !== item.key) }));
    if (item.uploadId) {
      try { await uploadsApi.remove(item.uploadId); } catch { /* cleanup is best effort */ }
    }
  };

  return { photos, error, addFiles, retry, remove, uploading: uploads.some((item) => item.status === "uploading") };
}
