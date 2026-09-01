import { Button } from "@/components/ui/button";
import { StateScreen } from "./state-screen";

export interface SuspendedStateProps {
  reason?: string;
  supportEmail?: string;
}

export function SuspendedState({
  reason = "Your account is suspended. Write to support if you think this is a mistake.",
  supportEmail = "support@kaamsetu.in",
}: SuspendedStateProps) {
  return (
    <StateScreen
      alert
      trade="welding"
      title="Account suspended"
      actions={
        <Button asChild>
          <a href={`mailto:${supportEmail}`}>Email support</a>
        </Button>
      }
    >
      <p>{reason}</p>
      <p className="mt-1 break-all text-base">{supportEmail}</p>
    </StateScreen>
  );
}
