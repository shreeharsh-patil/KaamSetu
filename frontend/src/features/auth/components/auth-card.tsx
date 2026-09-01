import Link from "next/link";
import { type ReactNode } from "react";
import { ArrowLeft } from "@/components/icons";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface AuthCardProps {
  children: ReactNode;
  title?: string;
  subtitle?: ReactNode;
  backHref?: string;
  onBack?: () => void;
  className?: string;
}

const back =
  "-ml-2 mb-3 inline-flex min-h-touch items-center gap-1.5 self-start rounded-full px-2 text-sm font-semibold text-muted-foreground hover:text-foreground";

/** Heading and form column shared by the sign-in steps. */
export function AuthCard({ children, title, subtitle, backHref, onBack, className }: AuthCardProps) {
  return (
    <div className={cn("flex w-full flex-col", className)}>
      {backHref ? (
        <Link href={backHref} className={back}>
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
      ) : onBack ? (
        <button type="button" onClick={onBack} className={back}>
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
      ) : null}
      {title && <h1 className="font-display text-4xl sm:text-5xl">{title}</h1>}
      {subtitle && <div className="mt-2 text-muted-foreground">{subtitle}</div>}
      <div className="mt-6 space-y-5">{children}</div>
    </div>
  );
}

export function AuthSkeleton() {
  return (
    <div aria-busy="true" className="w-full space-y-5">
      <span className="sr-only">Loading</span>
      <Skeleton className="h-12 w-3/4" />
      <Skeleton className="h-5 w-1/2" />
      <Skeleton className="h-16 w-full rounded-xl" />
      <Skeleton className="h-14 w-full rounded-full" />
    </div>
  );
}
