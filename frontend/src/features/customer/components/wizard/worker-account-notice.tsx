"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { useAuth } from "@/features/auth/use-auth";

export function WorkerAccountNotice() {
  const router = useRouter();
  const { logout } = useAuth();

  return (
    <Panel tone="sky" className="mx-auto max-w-xl">
      <h1 className="font-display text-3xl">You are signed in as a worker</h1>
      <p className="mt-3 max-w-[46ch]">Only customer accounts can book a job. Switch accounts, or go back to your work.</p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Button asChild>
          <Link href="/worker">Go to my work</Link>
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            logout();
            router.push("/login");
          }}
        >
          Switch to a customer account
        </Button>
      </div>
    </Panel>
  );
}
