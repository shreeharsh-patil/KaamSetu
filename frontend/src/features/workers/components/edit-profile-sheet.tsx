"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { BottomSheet, BottomSheetContent, BottomSheetDescription, BottomSheetHeader, BottomSheetTitle } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { WORKER_KEYS, workersApi } from "../api";
import type { WorkerProfile } from "../types";
import { errorMessage } from "./format";

function EditForm({ profile, onDone }: { profile: WorkerProfile; onDone: () => void }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(profile.displayName);
  const [rate, setRate] = useState(profile.pricing.hourlyRate ? String(profile.pricing.hourlyRate) : "");
  const [bio, setBio] = useState(profile.bio ?? "");
  const rateValid = rate === "" || (Number(rate) > 0 && Number(rate) <= 100000);
  const valid = name.trim().length >= 2 && rateValid;

  const save = useMutation({
    mutationFn: () =>
      workersApi.updateProfile({
        displayName: name.trim(),
        bio: bio.trim() || null,
        pricing: { ...profile.pricing, hourlyRate: rate === "" ? null : Number(rate), currency: "INR" },
      }),
    onSuccess: (updated) => {
      queryClient.setQueryData(WORKER_KEYS.profile, updated);
      toast.done("Profile saved");
      onDone();
    },
    onError: (error) => toast.problem(errorMessage(error, "Could not save your profile. Try again.")),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (valid) save.mutate();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block">
        <span className="mb-1 block font-semibold">Name customers see</span>
        <Input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="block">
        <span className="mb-1 block font-semibold">Rate per hour, in rupees</span>
        <Input inputMode="numeric" value={rate} onChange={(e) => setRate(e.target.value.replace(/\D/g, ""))} />
      </label>
      <label className="block">
        <span className="mb-1 block font-semibold">About your work</span>
        <Textarea rows={4} maxLength={1000} value={bio} onChange={(e) => setBio(e.target.value)} />
      </label>
      <Button type="submit" size="lg" className="w-full" disabled={!valid} isLoading={save.isPending}>
        Save
      </Button>
    </form>
  );
}

export function EditProfileSheet({ profile, open, onOpenChange }: { profile: WorkerProfile; open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <BottomSheet open={open} onOpenChange={onOpenChange}>
      <BottomSheetContent>
        <BottomSheetHeader>
          <BottomSheetTitle>Edit profile</BottomSheetTitle>
          <BottomSheetDescription>Customers see this when they choose a worker.</BottomSheetDescription>
        </BottomSheetHeader>
        <EditForm profile={profile} onDone={() => onOpenChange(false)} />
      </BottomSheetContent>
    </BottomSheet>
  );
}
