"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { customerApi, CUSTOMER_PROFILE_KEY, type CustomerAddress } from "../../api";
import { AddressFields, isAddressComplete } from "../address-fields";
import { LabelPicker } from "../label-picker";
import { LocationField } from "../location-field";

/** Add a new address, or change one when `address` is given. Mount it only while open. */
export function AddressDialog({
  address,
  first,
  onClose,
}: {
  address?: CustomerAddress;
  /** The first address becomes the default on its own. */
  first: boolean;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [label, setLabel] = useState(address?.label ?? "Home");
  const [values, setValues] = useState({
    addressLine: address?.addressLine ?? "",
    city: address?.city ?? "",
    state: address?.state ?? "Goa",
    pincode: address?.pincode ?? "",
  });
  const [point, setPoint] = useState(
    address?.coordinates ? { longitude: address.coordinates[0], latitude: address.coordinates[1] } : undefined
  );
  const [isDefault, setDefault] = useState(address?.isDefault ?? false);

  const save = useMutation({
    mutationFn: () => {
      const input = {
        label,
        addressLine: values.addressLine.trim(),
        city: values.city.trim(),
        state: values.state.trim(),
        pincode: values.pincode,
        ...(point ? { coordinates: [point.longitude, point.latitude] as [number, number] } : {}),
        isDefault,
      };
      return address ? customerApi.updateAddress(address.id, input) : customerApi.addAddress(input);
    },
    onSuccess: (profile) => {
      queryClient.setQueryData(CUSTOMER_PROFILE_KEY, profile);
      toast.done("Address saved");
      onClose();
    },
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{address ? "Change address" : "Add an address"}</DialogTitle>
          <DialogDescription>Saved addresses are one tap away when you book.</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            if (isAddressComplete(values)) save.mutate();
          }}
        >
          <LabelPicker value={label} onChange={setLabel} />
          <AddressFields value={values} onChange={(changes) => setValues((prev) => ({ ...prev, ...changes }))} />
          <LocationField latitude={point?.latitude} longitude={point?.longitude} onChange={setPoint} />
          {!first && !address?.isDefault && (
            <Checkbox
              id="make-default"
              label="Use this address by default"
              checked={isDefault}
              onChange={(e) => setDefault(e.target.checked)}
            />
          )}
          {save.isError && (
            <p role="alert" className="font-semibold text-destructive">
              {save.error instanceof Error ? save.error.message : "The address was not saved. Try again."}
            </p>
          )}
          {!isAddressComplete(values) && (
            <p className="text-sm text-muted-foreground">Fill in the street, town and 6 digit PIN code.</p>
          )}
          <Button type="submit" className="w-full" disabled={!isAddressComplete(values)} isLoading={save.isPending}>
            Save address
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
