import type { SkillLevel, WorkerEnrollmentRequest, WorkerProfile } from "../../types";

export const STORAGE_KEY = "kaamsetu_worker_onboarding_draft";

export type Draft = Omit<WorkerEnrollmentRequest, "serviceLocation" | "skills"> & {
  coordinates?: [number, number];
  skillIds: string[];
  experienceYears: number;
  skillLevel: SkillLevel;
  /** Saved figures per skill, kept until the worker changes years or level. */
  saved?: Record<string, { experienceYears: number; level: SkillLevel }>;
};

export const INITIAL_DRAFT: Draft = {
  displayName: "",
  primaryCategoryId: "",
  skillIds: [],
  experienceYears: 0,
  skillLevel: "INTERMEDIATE",
  bio: "",
  languages: ["en"],
  serviceArea: { city: "", pincode: "" },
  serviceRadiusKm: 15,
  pricing: { currency: "INR" },
  availabilityStatus: "OFFLINE",
};

export const STEPS = ["name", "trade", "skills", "experience", "level", "languages", "location", "town", "radius", "rate", "bio", "finish"] as const;
export type StepId = (typeof STEPS)[number];

/** Why this step cannot be left yet, or null when it can. Mirrors the server's rules. */
export function stepProblem(step: StepId, draft: Draft): string | null {
  switch (step) {
    case "name":
      return draft.displayName.trim().length < 2 ? "Enter your name." : null;
    case "trade":
      return draft.primaryCategoryId ? null : "Choose your trade.";
    case "skills":
      return draft.skillIds.length ? null : "Pick at least one kind of work.";
    case "languages":
      return draft.languages.length ? null : "Pick at least one language.";
    case "location":
      return draft.coordinates ? null : "We need your location to send you nearby jobs.";
    case "town":
      if (draft.serviceArea.city.trim().length < 2) return "Enter your town or city.";
      return /^\d{6}$/.test(draft.serviceArea.pincode) ? null : "A PIN code has six digits.";
    case "rate": {
      const rate = draft.pricing.hourlyRate ?? 0;
      return rate > 0 && rate <= 100000 ? null : "Enter your rate per hour.";
    }
    default:
      return null;
  }
}

/** A worker changing their setup starts from what is already saved. */
export function draftFromProfile(profile: WorkerProfile): Draft {
  const first = profile.skills[0];
  return {
    ...INITIAL_DRAFT,
    displayName: profile.displayName,
    primaryCategoryId: profile.primaryCategoryId ?? "",
    skillIds: profile.skills.map((s) => s.skillId),
    experienceYears: first?.experienceYears ?? 0,
    skillLevel: first?.level ?? "INTERMEDIATE",
    saved: Object.fromEntries(profile.skills.map((s) => [s.skillId, { experienceYears: s.experienceYears, level: s.level }])),
    bio: profile.bio ?? "",
    languages: profile.languages.length ? profile.languages : ["en"],
    coordinates: profile.serviceLocation?.coordinates,
    serviceArea: { city: profile.serviceArea?.city ?? "", pincode: profile.serviceArea?.pincode ?? "" },
    serviceRadiusKm: profile.serviceRadiusKm,
    pricing: { currency: "INR", hourlyRate: profile.pricing.hourlyRate ?? undefined, customRateDescription: profile.pricing.customRateDescription ?? undefined },
    availabilityStatus: profile.availabilityStatus === "AVAILABLE" ? "AVAILABLE" : "OFFLINE",
  };
}

export function toEnrollment(draft: Draft): WorkerEnrollmentRequest {
  return {
    displayName: draft.displayName.trim(),
    primaryCategoryId: draft.primaryCategoryId,
    skills: draft.skillIds.map((skillId) => ({ skillId, ...(draft.saved?.[skillId] ?? { experienceYears: draft.experienceYears, level: draft.skillLevel }) })),
    bio: draft.bio?.trim(),
    languages: draft.languages,
    serviceLocation: { type: "Point", coordinates: draft.coordinates! },
    serviceArea: { city: draft.serviceArea.city.trim(), pincode: draft.serviceArea.pincode },
    serviceRadiusKm: draft.serviceRadiusKm,
    pricing: draft.pricing,
    availabilityStatus: draft.availabilityStatus,
  };
}
