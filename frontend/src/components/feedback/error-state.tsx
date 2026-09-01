import { Button } from "@/components/ui/button";
import { StateScreen } from "./state-screen";

export interface ErrorStateProps {
  title?: string;
  message?: string;
  digest?: string;
  onRetry?: () => void;
  actionText?: string;
}

export function ErrorState({
  title = "That did not load",
  message = "Check your connection and try again.",
  digest,
  onRetry,
  actionText = "Try again",
}: ErrorStateProps) {
  return (
    <StateScreen
      compact
      alert
      trade="plumbing"
      title={title}
      actions={onRetry && <Button onClick={onRetry}>{actionText}</Button>}
    >
      <p>{message}</p>
      {digest && <p className="mt-1 break-all text-sm">Reference {digest}</p>}
    </StateScreen>
  );
}
