import Link from "next/link";
import { StateScreen } from "@/components/feedback/state-screen";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-1 items-center">
      <StateScreen
        trade="general-handyman"
        title="There is nothing at this address"
        actions={
          <Button asChild size="lg">
            <Link href="/">Go to the home page</Link>
          </Button>
        }
      >
        <p>The page may have moved, or the link has a typo.</p>
      </StateScreen>
    </div>
  );
}
