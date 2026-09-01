import { putPresignedFile, uploadsApi } from "@/features/uploads/api";
import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import type { VerificationRequest, VerificationType } from "./types";

export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
export const MAX_BYTES = 15 * 1024 * 1024;

interface Presigned {
  uploadId: string;
  uploadUrl: string;
  key: string;
  requiredHeaders?: Record<string, string>;
}

/** uploadsApi.presign is fixed to job photos, so private documents ask for their own purpose here. */
async function uploadDocument(file: File, onProgress: (percent: number) => void) {
  const upload = await apiClient.post<Presigned>(API_ENDPOINTS.UPLOADS.PRESIGN, {
    purpose: "VERIFICATION_DOCUMENT",
    filename: file.name,
    mimeType: file.type,
    sizeBytes: file.size,
  });
  await putPresignedFile(file, upload, onProgress);
  await uploadsApi.complete(upload.uploadId);
  // Private files have no public URL; the storage address without its signature identifies it.
  return { url: upload.uploadUrl.split("?")[0]!, key: upload.key, mimeType: file.type };
}

export const verificationApi = {
  mine: async () => {
    const response = await apiClient.get<{ items: VerificationRequest[] }>(API_ENDPOINTS.VERIFICATION.MINE, { params: { limit: 50 } });
    return response.items;
  },
  submit: async (type: VerificationType, files: File[], onProgress: (percent: number) => void) => {
    const documents = [];
    for (const [index, file] of files.entries()) {
      documents.push(await uploadDocument(file, (p) => onProgress(Math.round((index * 100 + p) / files.length))));
    }
    return apiClient.post<VerificationRequest>(API_ENDPOINTS.VERIFICATION.SUBMIT, { type, documents });
  },
};
