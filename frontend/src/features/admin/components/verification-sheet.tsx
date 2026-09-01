"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { adminApi } from "../api";
import { formatDateTime, sentence } from "../format";
import { usePeople } from "../use-lookups";
import type { VerificationRequest } from "../types";
import { StateBadge } from "./account-badge";
import { DetailSheet, EvidenceLinks, Facts, SheetSection } from "./detail-sheet";

const REASONS = ["The photo is too blurry to read", "The document is cut off", "The name does not match the account"];

export function VerificationSheet({
  request,
  name,
  onClose,
}: {
  request: VerificationRequest | null;
  name: string;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const { userById } = usePeople();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");

  useEffect(() => {
    setRejecting(false);
    setReason("");
  }, [request?.id]);

  const review = useMutation({
    mutationFn: (status: "APPROVED" | "REJECTED") =>
      adminApi.reviewVerification(request!.id, status, status === "REJECTED" ? reason.trim() : undefined),
    onSuccess: async (_, status) => {
      toast.done(status === "APPROVED" ? `${name} is verified` : `Sent back to ${name}`);
      onClose();
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (e) => toast.problem(e instanceof Error ? e.message : "The decision did not save. Try again."),
  });

  const open = request?.status === "PENDING" || request?.status === "REQUIRES_MORE_INFO";
  const images = request?.documents.filter((d) => d.mimeType?.startsWith("image/") && /^https?:\/\//i.test(d.url)) ?? [];

  return (
    <DetailSheet
      open={Boolean(request)}
      onClose={onClose}
      title={name}
      description={request ? sentence(request.type) : undefined}
      footer={
        open &&
        (rejecting ? (
          <>
            <Button variant="ghost" onClick={() => setRejecting(false)}>
              Back
            </Button>
            <Button
              variant="destructive"
              disabled={reason.trim().length < 3}
              isLoading={review.isPending}
              onClick={() => review.mutate("REJECTED")}
            >
              Reject request
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" onClick={() => setRejecting(true)} disabled={review.isPending}>
              Reject
            </Button>
            <Button isLoading={review.isPending} onClick={() => review.mutate("APPROVED")}>
              Approve and verify
            </Button>
          </>
        ))
      }
    >
      {request && (
        <>
          {rejecting && (
            <div className="mb-5 rounded-2xl bg-muted p-4">
              <label htmlFor="reject-reason" className="mb-2 block font-semibold">
                What should they fix?
              </label>
              <div className="mb-2 flex flex-wrap gap-1.5">
                {REASONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setReason(r)}
                    className="rounded-full bg-card px-3 py-1.5 text-left text-sm font-medium hover:bg-foreground/10"
                  >
                    {r}
                  </button>
                ))}
              </div>
              <Textarea id="reject-reason" autoFocus rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
            </div>
          )}
          <Facts
            items={[
              ["Status", <StateBadge key="s" value={request.status} />],
              ["Phone", userById.get(request.workerId)?.phone],
              ["Sent", formatDateTime(request.createdAt)],
              ["Reviewed", request.reviewedAt ? formatDateTime(request.reviewedAt) : null],
              ["Note", request.reason],
            ]}
          />
          <SheetSection title="Documents">
            <EvidenceLinks
              links={request.documents.map((d, i) => ({
                url: d.url,
                label: d.documentType ? sentence(d.documentType) : `Document ${i + 1}`,
              }))}
            />
            {images.map((d, i) => (
              // eslint-disable-next-line @next/next/no-img-element -- uploads come from the storage host, which next/image is not configured for
              <img key={d.url + i} src={d.url} alt={`Document ${i + 1} from ${name}`} className="mt-3 w-full rounded-lg border border-border" />
            ))}
          </SheetSection>
        </>
      )}
    </DetailSheet>
  );
}
