import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

export interface CustomerAddress {
  id: string; label: string; addressLine: string; city: string; state: string;
  pincode: string; coordinates?: [number, number]; isDefault: boolean;
}

export type CustomerAddressInput = Omit<CustomerAddress, "id">;

export interface CustomerProfile {
  fullName?: string;
  displayName?: string;
  defaultAddress?: CustomerAddress | null;
  savedAddresses?: CustomerAddress[];
}

/** Older records can lack a street line; never let that reach the screens as undefined. */
const withLine = (address: CustomerAddress) => ({ ...address, addressLine: address.addressLine ?? "" });

const clean = (profile: CustomerProfile): CustomerProfile => ({
  ...profile,
  savedAddresses: profile.savedAddresses?.map(withLine),
  defaultAddress: profile.defaultAddress ? withLine(profile.defaultAddress) : profile.defaultAddress,
});

/** Every address call answers with the whole profile. */
export const customerApi = {
  me: () => apiClient.get<CustomerProfile>(API_ENDPOINTS.CUSTOMERS.ME).then(clean),
  addAddress: (address: CustomerAddressInput) =>
    apiClient.post<CustomerProfile>(API_ENDPOINTS.CUSTOMERS.ADDRESSES, address).then(clean),
  updateAddress: (id: string, changes: Partial<CustomerAddressInput>) =>
    apiClient.patch<CustomerProfile>(API_ENDPOINTS.CUSTOMERS.ADDRESS(id), changes).then(clean),
  deleteAddress: (id: string) => apiClient.delete<CustomerProfile>(API_ENDPOINTS.CUSTOMERS.ADDRESS(id)).then(clean),
};

export const CUSTOMER_PROFILE_KEY = ["customer", "profile"] as const;
