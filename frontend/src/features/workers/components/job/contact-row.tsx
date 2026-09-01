"use client";

import Link from "next/link";
import { MessageSquare, Navigation, Phone, type IconType } from "@/components/icons";
import type { Job } from "@/features/jobs/types";
import { useWords } from "../words";

const tile =
  "flex h-20 flex-col items-center justify-center gap-1 rounded-2xl bg-card text-base font-bold active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function TileFace({ icon: Icon, label }: { icon: IconType; label: string }) {
  return (
    <>
      <Icon className="h-7 w-7" />
      {label}
    </>
  );
}

/** Directions, call, chat: what a worker needs with a thumb on the way. */
export function ContactRow({ job }: { job: Job }) {
  const words = useWords();
  const destination = `${job.location.latitude},${job.location.longitude}`;
  return (
    <div className={job.customer.phone ? "grid grid-cols-3 gap-2" : "grid grid-cols-2 gap-2"}>
      <a href={`https://www.google.com/maps/dir/?api=1&destination=${destination}`} target="_blank" rel="noopener noreferrer" className={tile}>
        <TileFace icon={Navigation} label={words("directions")} />
      </a>
      {job.customer.phone && (
        <a href={`tel:${job.customer.phone}`} className={tile}>
          <TileFace icon={Phone} label={words("call")} />
        </a>
      )}
      <Link href={`/messages/${job.id}?job=${job.id}`} className={tile}>
        <TileFace icon={MessageSquare} label={words("chat")} />
      </Link>
    </div>
  );
}
