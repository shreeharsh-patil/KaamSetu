import Link from "next/link";
import { Button } from "@/components/ui/button";
import { StateScreen, textLinkClass } from "./state-screen";

export interface ForbiddenStateProps {
  title?: string;
  description?: string;
  requiredRole?: string;
  currentRole?: string;
  onLogout?: () => void;
}

const HOME: Record<string, string> = { CUSTOMER: "/customer", WORKER: "/worker", ADMIN: "/admin", SUPPORT: "/admin" };

export function ForbiddenState({
  title = "This page is for a different account",
  description = "The account you are signed in with cannot open it.",
  currentRole,
  onLogout,
}: ForbiddenStateProps) {
  const home = currentRole ? HOME[currentRole] : undefined;

  return (
    <StateScreen
      trade="carpentry"
      title={title}
      actions={
        <>
          <Button asChild>
            <Link href={home ?? "/"}>{home ? "Go to my dashboard" : "Go to the home page"}</Link>
          </Button>
          <Link href="/login" onClick={() => onLogout?.()} className={textLinkClass}>
            Sign in with another number
          </Link>
        </>
      }
    >
      <p>{description}</p>
    </StateScreen>
  );
}
