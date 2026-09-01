import Link from "next/link";
import { Button } from "@/components/ui/button";
import { StateScreen } from "./state-screen";

export interface UnauthorizedStateProps {
  title?: string;
  description?: string;
  loginUrl?: string;
}

export function UnauthorizedState({
  title = "Sign in to see this",
  description = "Use your mobile number. We send you a code.",
  loginUrl = "/login",
}: UnauthorizedStateProps) {
  return (
    <StateScreen
      trade="carpentry"
      title={title}
      actions={
        <Button asChild size="lg">
          <Link href={loginUrl}>Sign in</Link>
        </Button>
      }
    >
      <p>{description}</p>
    </StateScreen>
  );
}
