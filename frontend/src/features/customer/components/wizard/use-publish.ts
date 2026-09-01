"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/toast";
import { jobsApi } from "@/features/jobs/api";
import { mapJobCreationFormToApi } from "@/features/jobs/mappers";
import type { JobCreationFormState } from "@/features/jobs/types";
import { ApiError } from "@/lib/api/errors";
import { customerApi, CUSTOMER_PROFILE_KEY, type CustomerAddress } from "../../api";
import { clearJobDraft } from "../../draft-storage";

function explain(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.isForbidden()) return "Only a customer account can book a job. Sign in with a customer account.";
    if (error.isNetworkError()) return "We could not reach KaamSetu. Check your connection and send it again.";
    const details = Array.isArray(error.details) ? (error.details as { message?: string }[]) : [];
    const messages = details.map((d) => d.message).filter(Boolean);
    if (messages.length) return messages.join(". ");
  }
  return error instanceof Error ? error.message : "Your job was not sent. Please try again.";
}

export function usePublish(saved: CustomerAddress[]) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isSubmitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const publish = async (form: JobCreationFormState, saveAs: string | null) => {
    if (isSubmitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const created = await jobsApi.createJob(mapJobCreationFormToApi(form));
      const alreadySaved = saved.some((a) => a.addressLine === form.addressLine && a.pincode === form.pincode);
      if (saveAs && !alreadySaved && form.latitude !== undefined && form.longitude !== undefined) {
        const line = form.addressLine.trim();
        const locality = form.locality.trim();
        try {
          await customerApi.addAddress({
            label: saveAs,
            addressLine: line.toLowerCase().includes(locality.toLowerCase()) ? line : `${line}, ${locality}`,
            city: form.city.trim(),
            state: form.state.trim(),
            pincode: form.pincode,
            coordinates: [form.longitude, form.latitude],
            isDefault: false,
          });
          void queryClient.invalidateQueries({ queryKey: CUSTOMER_PROFILE_KEY });
        } catch {
          toast.problem("Your job was sent, but the address was not saved.");
        }
      }
      clearJobDraft();
      void queryClient.invalidateQueries({ queryKey: ["jobs"] });
      router.push(`/customer/jobs/${created.id}/matching`);
    } catch (reason) {
      setError(explain(reason));
      setSubmitting(false);
    }
  };

  return { publish, isSubmitting, error };
}
