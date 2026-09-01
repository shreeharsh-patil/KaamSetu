import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Verified } from "@/components/icons";
import { cn } from "@/lib/utils";
import { initials } from "./format";

export function WorkerFace({
  name,
  photoUrl,
  className,
}: {
  name: string;
  photoUrl?: string | null;
  className?: string;
}) {
  return (
    <Avatar className={cn("h-14 w-14", className)}>
      {photoUrl && <AvatarImage src={photoUrl} alt="" />}
      <AvatarFallback className="text-base">{initials(name)}</AvatarFallback>
    </Avatar>
  );
}

export function VerifiedMark({ className }: { className?: string }) {
  return (
    <Verified
      weight="fill"
      role="img"
      aria-label="Verified"
      className={cn("inline h-[1.05em] w-[1.05em] shrink-0 text-success", className)}
    />
  );
}
