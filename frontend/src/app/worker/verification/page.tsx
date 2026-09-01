"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Check, Verified } from "@/components/icons";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { verificationApi } from "@/features/verification/api";
import { SubmitSheet } from "@/features/verification/components/submit-sheet";
import type { VerificationRequest, VerificationStatus, VerificationType } from "@/features/verification/types";
import { WORKER_KEYS, workersApi } from "@/features/workers/api";
import { errorMessage, formatDay } from "@/features/workers/components/format";
import { BackLink, Problem } from "@/features/workers/components/states";
import { cn } from "@/lib/utils";

const DOCUMENTS: Array<{ type: VerificationType; title: string; hint: string }> = [
  { type: "GOVERNMENT_ID", title: "Government ID", hint: "Aadhaar, PAN, voter card or driving licence" },
  { type: "ADDRESS_PROOF", title: "Address proof", hint: "Electricity bill, ration card or rent agreement" },
  { type: "POLICE_CLEARANCE", title: "Police clearance", hint: "Certificate from your police station" },
  { type: "TRADE_CERTIFICATE", title: "Trade certificate", hint: "ITI or training certificate" },
  { type: "OTHER", title: "Something else", hint: "Any other proof of your work" },
];

const REQUEST_STATUS: Record<VerificationStatus, { label: string; variant: BadgeProps["variant"] }> = {
  PENDING: { label: "Being checked", variant: "info" },
  APPROVED: { label: "Approved", variant: "success" },
  REJECTED: { label: "Not accepted", variant: "destructive" },
  REQUIRES_MORE_INFO: { label: "Needs more", variant: "warning" },
};

const OVERALL = {
  VERIFIED: { title: "You're verified", detail: "Customers see the verified mark on your profile.", tone: "bg-enamel text-white" },
  PENDING: { title: "Being checked", detail: "We'll show the result here. There's nothing else to do.", tone: "bg-sky text-ink" },
  REJECTED: { title: "Not verified yet", detail: "Read the note below and send the document again.", tone: "bg-rani text-white" },
  UNVERIFIED: { title: "Get verified", detail: "Send your government ID. Customers trust a verified worker more easily.", tone: "bg-marigold text-ink" },
} as const;

export default function WorkerVerificationPage() {
  const [target, setTarget] = useState<{ type: VerificationType; title: string; warning?: string } | null>(null);
  const profile = useQuery({ queryKey: WORKER_KEYS.profile, queryFn: workersApi.me });
  const requests = useQuery({ queryKey: ["worker", "verification"], queryFn: verificationApi.mine });

  const status = profile.data?.verificationStatus ?? "UNVERIFIED";
  const overall = OVERALL[status];
  // The list arrives newest first.
  const latest = (type: VerificationType): VerificationRequest | undefined => requests.data?.find((r) => r.type === type);

  return (
    <div className="mx-auto max-w-2xl">
      <BackLink href="/worker/profile">My profile</BackLink>

      {profile.isLoading ? (
        <Skeleton className="h-40 rounded-3xl" />
      ) : profile.error ? (
        <Problem title="Could not load your status" detail={errorMessage(profile.error, "Check your network.")} onRetry={() => profile.refetch()} />
      ) : (
        <div className={cn("flex items-center justify-between gap-4 rounded-3xl p-5 sm:p-7", overall.tone)}>
          <div>
            <h1 className="font-display text-4xl">{overall.title}</h1>
            <p className="mt-2 text-lg">{overall.detail}</p>
          </div>
          {status === "VERIFIED" && (
            <motion.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 16 }} className="shrink-0">
              <Verified weight="fill" className="h-20 w-20 text-marigold" />
            </motion.span>
          )}
        </div>
      )}

      <h2 className="mb-3 mt-8 text-2xl font-bold tracking-tight">Your documents</h2>
      {requests.isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
      ) : requests.error ? (
        <Problem title="Could not load your documents" detail={errorMessage(requests.error, "Check your network.")} onRetry={() => requests.refetch()} />
      ) : (
        <ul className="divide-y divide-border border-y border-border">
          {DOCUMENTS.map((doc) => {
            const request = latest(doc.type);
            const canSend = !request || request.status === "REJECTED" || request.status === "REQUIRES_MORE_INFO";
            return (
              <li key={doc.type} className="py-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold">{doc.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {request ? `Sent ${formatDay(request.createdAt).replace(/^(Today|Yesterday)$/, (day) => day.toLowerCase())}` : doc.hint}
                    </p>
                  </div>
                  {canSend ? (
                    <Button
                      variant={request || doc.type === "GOVERNMENT_ID" ? "default" : "outline"}
                      className="shrink-0"
                      aria-label={`${request ? "Send again" : "Add"}: ${doc.title}`}
                      onClick={() =>
                        setTarget({
                          type: doc.type,
                          title: doc.title,
                          warning: status === "VERIFIED" ? "Sending a new document puts your verified mark under review until it is checked." : undefined,
                        })
                      }
                    >
                      {request ? "Send again" : "Add"}
                    </Button>
                  ) : request.status === "APPROVED" ? (
                    <Check aria-hidden className="h-6 w-6 shrink-0 text-success" />
                  ) : null}
                </div>
                {request && (
                  <div className="mt-2">
                    <Badge variant={REQUEST_STATUS[request.status].variant}>{REQUEST_STATUS[request.status].label}</Badge>
                    {request.reason && (
                      <p className="mt-2 rounded-xl bg-card p-3">
                        <span className="block text-sm text-muted-foreground">Reviewer&apos;s note</span>
                        <span className="font-medium">{request.reason}</span>
                      </p>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <SubmitSheet target={target} onClose={() => setTarget(null)} />
    </div>
  );
}
