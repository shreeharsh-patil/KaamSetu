"use client";

import { useEffect, useRef, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import type { JobCreationFormState } from "@/features/jobs/types";
import type { CustomerAddress } from "../../api";
import { AddressFields } from "../address-fields";
import { Choice } from "../choice";
import { LabelPicker } from "../label-picker";
import { LocationField } from "../location-field";
import { Question } from "./question";

export function StepPlace({
  form,
  patch,
  saved,
  loading,
  saveAs,
  onSaveAsChange,
}: {
  form: JobCreationFormState;
  patch: (changes: Partial<JobCreationFormState>) => void;
  saved: CustomerAddress[];
  loading: boolean;
  /** Label to save a typed address under, or null to not save it. */
  saveAs: string | null;
  onSaveAsChange: (label: string | null) => void;
}) {
  const match = saved.find((a) => a.addressLine === form.addressLine && a.pincode === form.pincode);
  const [typing, setTyping] = useState(false);
  // A saved address without a usable street line still needs typing.
  const showForm =
    !loading &&
    (saved.length === 0 || typing || (!match && Boolean(form.addressLine)) || Boolean(match && match.addressLine.length < 5));

  const pick = (address: CustomerAddress) => {
    setTyping(false);
    patch({
      addressLabel: address.label,
      addressLine: address.addressLine,
      locality: address.city,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      longitude: address.coordinates?.[0],
      latitude: address.coordinates?.[1],
    });
  };

  const useAnother = () => {
    setTyping(true);
    patch({ addressLabel: "", addressLine: "", locality: "", city: "", state: "Goa", pincode: "", latitude: undefined, longitude: undefined });
  };

  // Nothing entered yet: start from the default address, ready to continue.
  const offered = useRef(false);
  useEffect(() => {
    if (loading || offered.current) return;
    offered.current = true;
    const home = saved.find((a) => a.isDefault && a.addressLine.length >= 5 && a.coordinates);
    if (home && !form.addressLine && !form.pincode) pick(home);
  });

  return (
    <Question title="Where should they come?" note="Only the worker who takes the job sees your exact address.">
      <div className="space-y-5">
        {loading && <Skeleton className="h-24 rounded-2xl" />}
        {saved.length > 0 && (
          <div role="radiogroup" aria-label="Saved addresses" className="space-y-2">
            {saved.map((address) => (
              <Choice
                key={address.id}
                selected={match?.id === address.id}
                onSelect={() => pick(address)}
                title={address.label}
                note={[address.addressLine, address.city, address.pincode].filter(Boolean).join(", ")}
              />
            ))}
            <Choice selected={showForm && !match} onSelect={useAnother} title="A different address" />
          </div>
        )}

        {showForm && (
          <>
            <AddressFields
              value={form}
              locality={form.locality}
              onChange={(changes) => patch({ ...changes, addressLabel: "" })}
            />
            <div className="space-y-3">
              <Checkbox
                id="save-address"
                checked={saveAs !== null}
                onChange={(e) => onSaveAsChange(e.target.checked ? "Home" : null)}
                label="Save this address for next time"
              />
              {saveAs !== null && <LabelPicker value={saveAs} onChange={onSaveAsChange} />}
            </div>
          </>
        )}

        {(showForm || (match && !match.coordinates)) && (
          <LocationField latitude={form.latitude} longitude={form.longitude} onChange={patch} />
        )}
      </div>
    </Question>
  );
}
