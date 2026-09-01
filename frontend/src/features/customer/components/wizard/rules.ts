import type { JobCreationFormState } from "@/features/jobs/types";
import { friendlyDateTime } from "@/features/jobs/format";
import { isAddressComplete } from "../address-fields";

export const STEP_NAMES = ["Service", "Problem", "Photos", "Address", "Time", "Check"] as const;
export const DESCRIPTION_LIMIT = 500;

export const EMPTY_FORM: JobCreationFormState = {
  categoryId: "",
  requiredSkills: [],
  title: "",
  description: "",
  urgency: "TODAY",
  timingOption: "ASAP",
  scheduledAt: "",
  addressLabel: "",
  addressLine: "",
  locality: "",
  city: "",
  state: "Goa",
  pincode: "",
  images: [],
};

/** A short title taken from the description, so people type their problem once. */
export function deriveTitle(description: string): string {
  const sentence = description.trim().split(/[.!?\n।]/)[0]?.trim() ?? "";
  if (sentence.length <= 60) return sentence;
  const cut = sentence.slice(0, 60);
  return cut.slice(0, cut.lastIndexOf(" ") > 30 ? cut.lastIndexOf(" ") : 60).trim();
}

export const isProblemValid = (form: JobCreationFormState) =>
  form.title.trim().length >= 5 && form.title.trim().length <= 120 && Boolean(form.description.trim());

export const isPlaceValid = (form: JobCreationFormState) =>
  isAddressComplete(form) &&
  Boolean(form.locality.trim()) &&
  form.latitude !== undefined &&
  form.longitude !== undefined;

export const isTimeValid = (form: JobCreationFormState) =>
  form.timingOption !== "SCHEDULED" ||
  Boolean(form.scheduledAt && new Date(form.scheduledAt).getTime() > Date.now());

/** The furthest step that can be shown with what has been filled in. */
export function furthestStep(form: JobCreationFormState): number {
  if (!form.categoryId) return 1;
  if (!isProblemValid(form)) return 2;
  if (!isPlaceValid(form)) return 4;
  if (!isTimeValid(form)) return 5;
  return 6;
}

export function describeTime(form: JobCreationFormState): string {
  const emergency = form.urgency === "EMERGENCY" ? ", marked as an emergency" : "";
  if (form.timingOption === "ASAP") return `As soon as possible${emergency}`;
  if (form.timingOption === "TODAY") return `Later today${emergency}`;
  if (form.timingOption === "TOMORROW") return "Tomorrow morning, around 9";
  return form.scheduledAt ? friendlyDateTime(form.scheduledAt) : "No day picked yet";
}

export const describeAddress = (form: JobCreationFormState) =>
  [form.addressLine, form.locality !== form.city ? form.locality : "", form.city, form.pincode]
    .filter((part) => part.trim())
    .join(", ");
