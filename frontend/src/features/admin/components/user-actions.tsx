"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/features/auth/use-auth";
import { adminApi } from "../api";
import type { AccountStatus } from "../types";

/** Suspend or restore one account. The API records the reason in the audit log. */
export function SuspendControl({ userId, status, name }: { userId: string; status: AccountStatus; name: string }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const suspended = status === "SUSPENDED";

  const mutation = useMutation({
    mutationFn: () => adminApi.setSuspended(userId, !suspended, reason.trim()),
    onSuccess: async () => {
      toast.done(suspended ? `${name} can sign in again` : `${name} is suspended`);
      setOpen(false);
      setReason("");
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (e) => toast.problem(e instanceof Error ? e.message : "That did not save. Try again."),
  });

  if (user?.role !== "ADMIN") {
    return <p className="text-sm text-muted-foreground">Only an administrator can suspend or restore accounts.</p>;
  }
  if (user.id === userId) {
    return <p className="text-sm text-muted-foreground">This is your own account.</p>;
  }

  if (!open) {
    return (
      <Button variant="outline" onClick={() => setOpen(true)}>
        {suspended ? "Restore account" : "Suspend account"}
      </Button>
    );
  }

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (reason.trim().length >= 3) mutation.mutate();
      }}
    >
      <label className="block font-semibold" htmlFor="suspend-reason">
        {suspended ? "Why is this account being restored?" : "Why is this account being suspended?"}
      </label>
      <Textarea
        id="suspend-reason"
        autoFocus
        rows={3}
        maxLength={500}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        helperText={suspended ? "Saved in the audit log." : "Saved in the audit log. They will not be able to sign in."}
      />
      <div className="flex gap-2">
        <Button
          type="submit"
          variant={suspended ? "default" : "destructive"}
          isLoading={mutation.isPending}
          disabled={reason.trim().length < 3}
        >
          {suspended ? "Restore" : "Suspend"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
