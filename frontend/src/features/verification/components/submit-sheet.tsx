"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Camera, X } from "@/components/icons";
import { BottomSheet, BottomSheetContent, BottomSheetDescription, BottomSheetHeader, BottomSheetTitle } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { WORKER_KEYS } from "@/features/workers/api";
import { errorMessage } from "@/features/workers/components/format";
import { ACCEPTED_TYPES, MAX_BYTES, verificationApi } from "../api";
import type { VerificationType } from "../types";

const MAX_FILES = 3;

interface Props {
  type: VerificationType;
  title: string;
  warning?: string;
  onDone: () => void;
}

function SubmitForm({ type, warning, onDone }: Omit<Props, "title">) {
  const queryClient = useQueryClient();
  const [files, setFiles] = useState<File[]>([]);
  const [problem, setProblem] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const submit = useMutation({
    mutationFn: () => verificationApi.submit(type, files, setProgress),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["worker", "verification"] });
      queryClient.invalidateQueries({ queryKey: WORKER_KEYS.profile });
      toast.done("Sent for checking");
      onDone();
    },
  });

  const add = (list: FileList | null) => {
    submit.reset();
    const picked = Array.from(list ?? []);
    const good = picked.filter((f) => ACCEPTED_TYPES.includes(f.type) && f.size <= MAX_BYTES);
    setProblem(good.length < picked.length ? "Use a photo (JPG, PNG or WebP) or a PDF, up to 15 MB each." : null);
    setFiles((current) => [...current, ...good].slice(0, MAX_FILES));
  };

  return (
    <div className="space-y-4">
      {warning && <p className="rounded-xl bg-sky p-3 font-medium text-ink">{warning}</p>}
      {files.length > 0 && (
        <ul className="divide-y divide-border border-y border-border">
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`} className="flex items-center gap-2 py-1">
              <span className="min-w-0 flex-1 truncate font-semibold">{file.name}</span>
              <Button variant="ghost" size="icon" aria-label={`Remove ${file.name}`} disabled={submit.isPending} onClick={() => setFiles(files.filter((_, i) => i !== index))}>
                <X className="h-5 w-5" />
              </Button>
            </li>
          ))}
        </ul>
      )}
      {files.length < MAX_FILES && (
        <label className="flex min-h-[104px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-foreground/25 p-4 text-center text-lg font-bold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
          <Camera className="h-8 w-8" />
          {files.length === 0 ? "Take a photo or choose a file" : "Add another side or page"}
          <input
            type="file"
            accept={ACCEPTED_TYPES.join(",")}
            multiple
            className="sr-only"
            disabled={submit.isPending}
            onChange={(event) => {
              add(event.target.files);
              event.target.value = "";
            }}
          />
        </label>
      )}
      {(problem || submit.error) && (
        <p role="alert" className="font-semibold text-destructive">
          {problem ?? `${errorMessage(submit.error, "Upload failed")}. Check your network and try again.`}
        </p>
      )}
      {submit.isPending && (
        <div role="progressbar" aria-label="Uploading" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} className="h-3 overflow-hidden rounded-full bg-foreground/10">
          <div className="h-full origin-left rounded-full bg-primary transition-transform" style={{ transform: `scaleX(${progress / 100})` }} />
        </div>
      )}
      <Button size="lg" className="w-full" disabled={files.length === 0} isLoading={submit.isPending} onClick={() => submit.mutate()}>
        Send for checking
      </Button>
    </div>
  );
}

export function SubmitSheet({ target, onClose }: { target: Omit<Props, "onDone"> | null; onClose: () => void }) {
  return (
    <BottomSheet open={target !== null} onOpenChange={(open) => !open && onClose()}>
      {target && (
        <BottomSheetContent>
          <BottomSheetHeader>
            <BottomSheetTitle>{target.title}</BottomSheetTitle>
            <BottomSheetDescription>Make sure your name and the text are easy to read. Only KaamSetu staff see it.</BottomSheetDescription>
          </BottomSheetHeader>
          <SubmitForm key={target.type} type={target.type} warning={target.warning} onDone={onClose} />
        </BottomSheetContent>
      )}
    </BottomSheet>
  );
}
