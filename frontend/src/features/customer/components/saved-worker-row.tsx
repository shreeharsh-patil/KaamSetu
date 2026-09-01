import Link from "next/link";
import { ShieldCheck } from "@/components/icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ToolArt } from "@/components/three/tool-art";
import type { DirectoryWorker } from "@/features/workers/directory";
import { formatINR } from "@/lib/utils";

const AVAILABILITY = { AVAILABLE: "Free now", BUSY: "Busy right now", OFFLINE: "Not taking jobs right now" };

export function SavedWorkerRow({ worker, onRemove }: { worker: DirectoryWorker; onRemove: () => void }) {
  const again = new URLSearchParams({
    worker: worker.id,
    workerName: worker.displayName,
    ...(worker.category ? { category: worker.category.slug } : {}),
  });
  const facts = [
    worker.rating.count > 0 ? `Rated ${worker.rating.average.toFixed(1)} out of 5 (${worker.rating.count})` : "No reviews yet",
    worker.completedJobs > 0 ? `${worker.completedJobs} ${worker.completedJobs === 1 ? "job" : "jobs"} done` : null,
    worker.hourlyRate ? `${formatINR(worker.hourlyRate)} an hour` : null,
    worker.city,
  ].filter(Boolean);

  return (
    <div className="rounded-2xl bg-card p-5">
      <div className="flex items-start gap-4">
        <Avatar className="h-14 w-14">
          <AvatarImage src={worker.profilePhotoUrl ?? undefined} alt="" />
          <AvatarFallback className="text-xl">{worker.displayName.slice(0, 1).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <span className="truncate">{worker.displayName}</span>
            {worker.isVerified && <ShieldCheck className="h-5 w-5 shrink-0 text-success" aria-label="Identity verified" />}
          </h2>
          {worker.category && <p className="font-semibold">{worker.category.name}</p>}
          <p className="text-sm text-muted-foreground">{facts.join(", ")}</p>
          <p className={worker.availabilityStatus === "AVAILABLE" ? "text-sm font-semibold text-success" : "text-sm text-muted-foreground"}>
            {AVAILABILITY[worker.availabilityStatus]}
          </p>
        </div>
        <ToolArt trade={worker.category?.slug} className="hidden h-20 w-20 shrink-0 sm:block" sizes="80px" />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button asChild className="flex-1 sm:flex-none">
          <Link href={`/customer/jobs/new?${again}`}>Book again</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href={`/workers/${worker.id}`}>Profile</Link>
        </Button>
        <Button variant="ghost" onClick={onRemove}>
          Remove
        </Button>
      </div>
    </div>
  );
}
