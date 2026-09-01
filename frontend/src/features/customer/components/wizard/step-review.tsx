"use client";

import type { ReactNode } from "react";
import { ToolArt } from "@/components/three/tool-art";
import type { JobCreationFormState, ServiceCategory } from "@/features/jobs/types";
import { PriceNote } from "./price-note";
import { Question } from "./question";
import { describeAddress, describeTime } from "./rules";
import type { PhotoItem } from "./use-job-photos";

export function StepReview({
  form,
  category,
  photos,
  workerName,
  onEdit,
}: {
  form: JobCreationFormState;
  category?: ServiceCategory;
  photos: PhotoItem[];
  workerName?: string;
  onEdit: (step: number) => void;
}) {
  return (
    <Question title="Check and send">
      <div className="rounded-3xl bg-card p-5">
        <div className="flex items-center gap-4 border-b border-border pb-4">
          <ToolArt trade={category?.slug} className="h-20 w-20 shrink-0" sizes="80px" />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-muted-foreground">{category?.name ?? "Service"}</p>
            <p className="break-words text-xl font-bold leading-snug">{form.title}</p>
          </div>
          <EditButton label="service" onClick={() => onEdit(1)} />
        </div>
        <dl>
          <Row label="Problem" onEdit={() => onEdit(2)}>
            <span className="whitespace-pre-wrap">{form.description}</span>
          </Row>
          <Row label="Photos" onEdit={() => onEdit(3)}>
            {photos.length === 0 ? "None" : `${form.images.length} attached`}
          </Row>
          <Row label="Address" onEdit={() => onEdit(4)}>
            {describeAddress(form)}
          </Row>
          <Row label="Time" onEdit={() => onEdit(5)}>
            {describeTime(form)}
          </Row>
        </dl>
      </div>

      <div className="mt-4 space-y-4">
        <PriceNote categoryId={form.categoryId} />
        <p className="text-sm text-muted-foreground">
          {workerName
            ? `${workerName} is asked first, then others nearby.`
            : "Your job goes to available workers near you. The first to accept gets it."}{" "}
          Nothing is charged when you send it.
        </p>
      </div>
    </Question>
  );
}

function Row({ label, onEdit, children }: { label: string; onEdit: () => void; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 border-b border-border py-4 last:border-b-0 last:pb-0">
      <div className="min-w-0 flex-1">
        <dt className="text-sm text-muted-foreground">{label}</dt>
        <dd className="mt-0.5 break-words font-medium">{children}</dd>
      </div>
      <EditButton label={label.toLowerCase()} onClick={onEdit} />
    </div>
  );
}

function EditButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="min-h-touch shrink-0 rounded-full px-2 text-sm font-semibold underline decoration-accent decoration-2 underline-offset-4">
      Change<span className="sr-only"> {label}</span>
    </button>
  );
}
