"use client";

import { Camera, CheckCircle2, RefreshCw, X } from "@/components/icons";
import { Question } from "./question";
import { MAX_IMAGES, type useJobPhotos } from "./use-job-photos";

export function StepPhotos({ photos, error, addFiles, retry, remove }: ReturnType<typeof useJobPhotos>) {
  return (
    <Question title="Add a photo" note="Optional. A clear picture saves a second visit.">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.map((photo, i) => (
          <li key={photo.id} className="relative aspect-square overflow-hidden rounded-2xl bg-sky text-ink">
            {photo.previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo.previewUrl} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full flex-col items-center justify-center gap-2 p-3 text-center font-semibold">
                <CheckCircle2 className="h-7 w-7" />
                Photo {i + 1} uploaded
              </span>
            )}
            {photo.status === "uploading" && (
              <span className="absolute inset-x-2 bottom-2 rounded-full bg-ink px-3 py-1 text-sm font-semibold text-white">
                Uploading {photo.progress}%
              </span>
            )}
            {photo.status === "error" && (
              <button
                type="button"
                onClick={() => retry(photo)}
                className="absolute inset-x-2 bottom-2 flex min-h-touch items-center justify-center gap-2 rounded-full bg-rani text-sm font-semibold text-white"
              >
                <RefreshCw className="h-4 w-4" />
                Failed. Try again
              </button>
            )}
            <button
              type="button"
              onClick={() => void remove(photo)}
              aria-label={`Remove photo ${i + 1}`}
              className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full bg-ink text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </li>
        ))}
        {photos.length < MAX_IMAGES && (
          <li className={photos.length === 0 ? "col-span-full" : "aspect-square"}>
            <label className="flex h-full min-h-40 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-foreground/30 bg-card p-4 text-center font-bold hover:border-primary focus-within:ring-2 focus-within:ring-ring">
              <Camera className="h-8 w-8" />
              {photos.length === 0 ? "Take or choose a photo" : "Add another"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="sr-only"
                onChange={(e) => {
                  addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
          </li>
        )}
      </ul>
      {error && (
        <p role="alert" className="mt-3 font-medium text-destructive">
          {error}
        </p>
      )}
      <p className="mt-3 text-sm text-muted-foreground">Up to {MAX_IMAGES} photos, 5 MB each.</p>
    </Question>
  );
}
