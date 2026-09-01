"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { jobsApi } from "@/features/jobs/api";
import type { JobCreationFormState } from "@/features/jobs/types";
import { applyVoiceDraft } from "@/features/voice-booking/classification";
import { customerApi, CUSTOMER_PROFILE_KEY } from "../../api";
import { readJobDraft, writeJobDraft } from "../../draft-storage";
import { EMPTY_FORM, deriveTitle, furthestStep } from "./rules";

function editUrl(edit: (params: URLSearchParams) => void, mode: "push" | "replace") {
  const url = new URL(window.location.href);
  edit(url.searchParams);
  window.history[mode === "push" ? "pushState" : "replaceState"](null, "", url);
}

/**
 * The booking's state: restored from the draft, seeded from the link that opened
 * it, and saved on every change. The step lives in the URL so the phone's back
 * button walks back through the questions.
 */
export function useBookingForm(isCustomer: boolean) {
  const searchParams = useSearchParams();
  const [form, setForm] = useState<JobCreationFormState>(EMPTY_FORM);
  const [restored, setRestored] = useState(false);
  const [ready, setReady] = useState(false);
  const pushed = useRef(0);

  const categories = useQuery({ queryKey: ["service-categories"], queryFn: jobsApi.getCategories });
  const profile = useQuery({ queryKey: CUSTOMER_PROFILE_KEY, queryFn: customerApi.me, enabled: isCustomer });

  const patch = useCallback(
    (changes: Partial<JobCreationFormState>) => setForm((prev) => ({ ...prev, ...changes })),
    []
  );

  useEffect(() => {
    const draft = readJobDraft();
    if (draft) setForm((prev) => ({ ...applyVoiceDraft(prev, draft), images: draft.images ?? [] }));
    setRestored(true);
  }, []);

  // Apply what the link asked for, once, after the draft is back.
  useEffect(() => {
    if (!restored || ready) return;
    const wanted = searchParams.get("category");
    const query = searchParams.get("query")?.trim().slice(0, 500);
    if (wanted && categories.isLoading) return;

    const match = categories.data?.find((c) => c.id === wanted || c.slug === wanted);
    let next = form;
    if (match && match.id !== next.categoryId) {
      const freshProblem = next.categoryId
        ? { title: "", description: "", images: [], estimatedPrice: undefined, source: "APP" as const }
        : {};
      next = { ...next, ...freshProblem, categoryId: match.id, requiredSkills: [] };
    }
    if (query) next = { ...next, description: query, title: deriveTitle(query) };
    setForm(next);

    const fromVoice = searchParams.get("source") === "voice" || next.source === "VOICE";
    const startStep = fromVoice ? furthestStep(next) : match ? 2 : null;
    // Category and query are consumed, so a reload cannot undo later changes.
    editUrl((params) => {
      params.delete("category");
      params.delete("query");
      if (!params.has("step") && startStep) params.set("step", String(startStep));
    }, "replace");
    setReady(true);
  }, [restored, ready, searchParams, categories.isLoading, categories.data, form]);

  const defaultAddress = profile.data?.defaultAddress;
  useEffect(() => {
    if (!ready || !defaultAddress) return;
    setForm((prev) => {
      if (prev.addressLine || prev.latitude !== undefined) return prev;
      return {
        ...prev,
        addressLabel: defaultAddress.label,
        addressLine: defaultAddress.addressLine,
        locality: defaultAddress.city,
        city: defaultAddress.city,
        state: defaultAddress.state,
        pincode: defaultAddress.pincode,
        longitude: defaultAddress.coordinates?.[0],
        latitude: defaultAddress.coordinates?.[1],
      };
    });
  }, [ready, defaultAddress]);

  useEffect(() => {
    if (ready) writeJobDraft(form);
  }, [ready, form]);

  const requested = Number(searchParams.get("step")) || 1;
  const step = Math.min(Math.max(Math.round(requested), 1), furthestStep(form));

  const goTo = useCallback((next: number) => {
    pushed.current += 1;
    editUrl((params) => params.set("step", String(next)), "push");
    window.scrollTo({ top: 0 });
  }, []);

  const back = useCallback(() => {
    if (pushed.current > 0) {
      pushed.current -= 1;
      window.history.back();
    } else {
      editUrl((params) => params.set("step", String(Math.max(1, step - 1))), "replace");
    }
  }, [step]);

  const workerId = searchParams.get("worker");
  const preferred =
    workerId && /^[a-f0-9]{24}$/i.test(workerId)
      ? { id: workerId, name: searchParams.get("workerName")?.slice(0, 60) || "Your chosen worker" }
      : null;

  const dropPreferred = useCallback(() => {
    editUrl((params) => {
      params.delete("worker");
      params.delete("workerName");
    }, "replace");
  }, []);

  return {
    form,
    setForm,
    patch,
    ready,
    step,
    goTo,
    back,
    preferred,
    dropPreferred,
    categories,
    savedAddresses: profile.data?.savedAddresses ?? [],
    addressesLoading: profile.isLoading && isCustomer,
  };
}
