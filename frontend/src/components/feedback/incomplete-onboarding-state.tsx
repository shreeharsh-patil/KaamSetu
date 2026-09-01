import Link from "next/link";
import { Button } from "@/components/ui/button";
import { StateScreen } from "./state-screen";

export interface IncompleteOnboardingStateProps {
  role?: "worker" | "customer";
  onboardingUrl?: string;
}

export function IncompleteOnboardingState({
  role = "worker",
  onboardingUrl = "/worker/onboarding",
}: IncompleteOnboardingStateProps) {
  return (
    <StateScreen
      trade={role === "worker" ? "electrician" : "home-cleaning"}
      title="Finish setting up first"
      actions={
        <Button asChild>
          <Link href={onboardingUrl}>Continue setup</Link>
        </Button>
      }
    >
      <p>
        {role === "worker"
          ? "Add your skills, service area and ID before job offers can reach you."
          : "Add your address and contact details before you book."}
      </p>
    </StateScreen>
  );
}
