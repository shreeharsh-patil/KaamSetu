"use client";

import { Input } from "@/components/ui/input";

export interface AddressValues {
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
}

/** The typed address, shared by the address book and the booking flow. */
export function AddressFields({
  value,
  onChange,
  locality,
}: {
  value: AddressValues;
  onChange: (changes: Partial<AddressValues> & { locality?: string }) => void;
  /** Only the booking flow asks for a locality; saved addresses do not store one. */
  locality?: string;
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Field id="addressLine" label="House, flat and street" className="col-span-2">
        <Input
          id="addressLine"
          autoComplete="street-address"
          placeholder="12 Rua de Ourem, second floor"
          maxLength={200}
          value={value.addressLine}
          onChange={(e) => onChange({ addressLine: e.target.value })}
        />
      </Field>
      {locality !== undefined && (
        <Field id="locality" label="Area" className="col-span-2">
          <Input
            id="locality"
            placeholder="Fontainhas"
            maxLength={50}
            value={locality}
            onChange={(e) => onChange({ locality: e.target.value })}
          />
        </Field>
      )}
      <Field id="city" label="Town or city">
        <Input id="city" autoComplete="address-level2" placeholder="Panaji" value={value.city} onChange={(e) => onChange({ city: e.target.value })} />
      </Field>
      <Field id="pincode" label="PIN code">
        <Input
          id="pincode"
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder="403001"
          maxLength={6}
          value={value.pincode}
          onChange={(e) => onChange({ pincode: e.target.value.replace(/\D/g, "") })}
        />
      </Field>
      <Field id="state" label="State" className="col-span-2">
        <Input id="state" autoComplete="address-level1" value={value.state} onChange={(e) => onChange({ state: e.target.value })} />
      </Field>
    </div>
  );
}

function Field({ id, label, className, children }: { id: string; label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      {children}
    </div>
  );
}

export const isAddressComplete = (value: AddressValues) =>
  value.addressLine.trim().length >= 5 &&
  value.city.trim().length >= 2 &&
  value.state.trim().length >= 2 &&
  /^\d{6}$/.test(value.pincode);
