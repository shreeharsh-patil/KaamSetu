"use client";

import { useState } from "react";
import { VoiceRecorder } from "@/components/voice/voice-recorder";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

export interface ExtractedWorkerProfile {
  trade?: string;
  yearsExperience?: number;
  skills: string[];
  bio: string;
}

export interface VoiceProfileBuilderProps {
  onProfileExtracted: (data: ExtractedWorkerProfile) => void;
  className?: string;
}

interface ExtractResponse {
  experienceYears?: number;
  suggestedSkills?: string[];
  bio?: string;
}

/** A worker talks about their work; only what the server picks out is offered back. */
export function VoiceProfileBuilder({ onProfileExtracted, className = "" }: VoiceProfileBuilderProps) {
  const [words, setWords] = useState("");
  const [data, setData] = useState<ExtractedWorkerProfile | null>(null);
  const [status, setStatus] = useState<"idle" | "working" | "failed" | "used">("idle");

  const read = async (text: string) => {
    setWords(text);
    setStatus("working");
    try {
      const result = await apiClient.post<ExtractResponse>(API_ENDPOINTS.AI.EXTRACT_PROFILE, { text });
      setData({ yearsExperience: result.experienceYears, skills: result.suggestedSkills ?? [], bio: result.bio || text });
      setStatus("idle");
    } catch {
      setData(null);
      setStatus("failed");
    }
  };

  const use = (profile: ExtractedWorkerProfile) => {
    onProfileExtracted(profile);
    setStatus("used");
  };

  const restart = () => {
    setData(null);
    setStatus("idle");
  };

  return (
    <div className={className}>
      {status === "working" ? (
        <div role="status" className="flex flex-col items-center gap-3 rounded-[28px] bg-card py-12">
          <Spinner />
          <p className="font-semibold">Reading what you said</p>
        </div>
      ) : status === "failed" ? (
        <div role="alert" className="rounded-2xl bg-card p-5">
          <p className="font-semibold">We could not pick out your skills just now.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button onClick={() => read(words)}>Try again</Button>
            <Button variant="outline" onClick={() => use({ skills: [], bio: words })}>
              Use my words as the bio
            </Button>
          </div>
        </div>
      ) : data ? (
        <div className="rounded-2xl bg-card p-5">
          {data.skills.length > 0 && (
            <>
              <h3 className="font-bold">Skills</h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {data.skills.map((skill) => (
                  <Badge key={skill} variant="secondary">
                    {skill}
                  </Badge>
                ))}
              </div>
            </>
          )}
          {data.yearsExperience !== undefined && <p className="mt-3">{data.yearsExperience} years of experience</p>}
          <h3 className="mt-3 font-bold">About you</h3>
          <p className="mt-1 whitespace-pre-wrap break-words">{data.bio}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={() => use(data)} disabled={status === "used"}>
              {status === "used" ? "Added to your profile form" : "Use these details"}
            </Button>
            <Button variant="outline" onClick={restart}>
              Record again
            </Button>
          </div>
        </div>
      ) : status === "used" ? (
        <p className="rounded-2xl bg-card p-5 font-semibold">Added to your profile form.</p>
      ) : (
        <VoiceRecorder
          onConfirmText={read}
          title="Tell us about your work"
          description="Say your trade, how many years, and what you do most."
          placeholderPrompt="Main 6 saal se electrician ka kaam karta hoon, wiring aur MCB repair"
        />
      )}
    </div>
  );
}
