"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { Edit3, Plus, Trash2 } from "@/components/icons";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageTitle } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { customerApi, CUSTOMER_PROFILE_KEY, type CustomerAddress } from "@/features/customer/api";
import { AddressDialog } from "@/features/customer/components/addresses/address-dialog";
import { LoadError } from "@/features/jobs/components/load-error";

export default function AddressBookPage() {
  const queryClient = useQueryClient();
  const profile = useQuery({ queryKey: CUSTOMER_PROFILE_KEY, queryFn: customerApi.me });
  // null: closed. "new": adding. Otherwise the address being changed.
  const [editing, setEditing] = useState<CustomerAddress | "new" | null>(null);
  const [removing, setRemoving] = useState<CustomerAddress | null>(null);
  const addresses = profile.data?.savedAddresses ?? [];

  const makeDefault = useMutation({
    mutationFn: (id: string) => customerApi.updateAddress(id, { isDefault: true }),
    onSuccess: (next) => {
      queryClient.setQueryData(CUSTOMER_PROFILE_KEY, next);
      toast.done("Default address changed");
    },
    onError: () => toast.problem("Could not change the default. Try again."),
  });

  const remove = async () => {
    if (!removing) return;
    try {
      queryClient.setQueryData(CUSTOMER_PROFILE_KEY, await customerApi.deleteAddress(removing.id));
      toast.done("Address deleted");
    } catch {
      toast.problem("Could not delete the address. Try again.");
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle title="Saved addresses" note="Book without typing your address again.">
        {addresses.length > 0 && (
          <Button onClick={() => setEditing("new")}>
            <Plus className="h-5 w-5" />
            Add address
          </Button>
        )}
      </PageTitle>

      {profile.isLoading ? (
        <div className="space-y-3" aria-busy="true" aria-label="Loading addresses">
          <Skeleton className="h-36 rounded-2xl" />
          <Skeleton className="h-36 rounded-2xl" />
        </div>
      ) : profile.isError ? (
        <LoadError what="your addresses" onRetry={() => void profile.refetch()} />
      ) : addresses.length === 0 ? (
        <div className="rounded-3xl bg-sky p-8 text-ink">
          <p className="font-display text-3xl">No addresses yet</p>
          <p className="mt-2 max-w-[40ch]">Add your home or shop once and pick it with one tap next time.</p>
          <Button className="mt-5 bg-ink text-white hover:bg-ink/85" onClick={() => setEditing("new")}>
            Add an address
          </Button>
        </div>
      ) : (
        <ul className="space-y-3">
          <AnimatePresence initial={false}>
            {addresses.map((address) => (
              <motion.li
                key={address.id}
                layout
                exit={{ opacity: 0, x: -40 }}
                className="rounded-2xl bg-card p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-2xl font-bold tracking-tight">{address.label}</h2>
                      {address.isDefault && <Badge variant="warning">Default</Badge>}
                    </div>
                    <p className="mt-1 break-words">{address.addressLine}</p>
                    <p className="text-muted-foreground">
                      {address.city}, {address.state} {address.pincode}
                    </p>
                    {!address.coordinates && (
                      <p className="mt-1 text-sm font-semibold text-destructive">No map point yet. Edit to add one.</p>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button variant="secondary" size="icon" aria-label={`Edit ${address.label}`} onClick={() => setEditing(address)}>
                      <Edit3 className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon" aria-label={`Delete ${address.label}`} onClick={() => setRemoving(address)}>
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
                {!address.isDefault && (
                  <Button
                    variant="link"
                    className="mt-3"
                    disabled={makeDefault.isPending}
                    onClick={() => makeDefault.mutate(address.id)}
                  >
                    Use by default
                  </Button>
                )}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      {editing && (
        <AddressDialog
          address={editing === "new" ? undefined : editing}
          first={addresses.length === 0}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        isOpen={removing !== null}
        onClose={() => setRemoving(null)}
        onConfirm={remove}
        title={`Delete ${removing?.label ?? "this address"}?`}
        description={removing ? [removing.addressLine, removing.city].filter(Boolean).join(", ") : ""}
        confirmLabel="Delete address"
        cancelLabel="Keep it"
        variant="destructive"
      />
    </div>
  );
}
