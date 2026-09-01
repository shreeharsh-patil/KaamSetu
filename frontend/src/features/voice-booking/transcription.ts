import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

let serverCheck: Promise<boolean> | null = null;

/**
 * Whether the server can really turn audio into text. The mock provider returns
 * a made-up sentence whatever you say, so it is never used.
 */
export function serverCanTranscribe(): Promise<boolean> {
  serverCheck ??= apiClient
    .get<{ providerName?: string; available?: boolean }>(API_ENDPOINTS.SPEECH.STATUS, { skipAuth: true })
    .then((s) => s.available !== false && !(s.providerName ?? "mock").startsWith("mock"))
    .catch(() => {
      serverCheck = null;
      return false;
    });
  return serverCheck;
}

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(new Error("Could not read the recording"));
    reader.readAsDataURL(blob);
  });
}

export async function transcribe(wav: Blob, language: string, hint: string): Promise<string> {
  const chosen = language === "auto" ? undefined : language;
  const result = await apiClient.post<{ transcript?: string }>(
    API_ENDPOINTS.SPEECH.TRANSCRIBE,
    { audio: await toBase64(wav), mimeType: "audio/wav", language: chosen, hintText: chosen && hint ? hint : undefined },
    { skipAuth: true, timeoutMs: 45_000 }
  );
  return result.transcript?.trim() ?? "";
}
