import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { mapApiOfferToView } from "@/features/jobs/mappers";
import type { ApiJobOfferView, JobOffer } from "@/features/jobs/types";

/** The shared offer view plus the two fields the countdown and tool art need. */
export type WorkerOffer = JobOffer & { createdAt: string; categorySlug: string };

const toOffer = (offer: ApiJobOfferView): WorkerOffer => ({
  ...mapApiOfferToView(offer),
  createdAt: offer.createdAt,
  categorySlug: offer.job.category.slug,
});

export const OFFER_KEYS = {
  /** The socket layer invalidates this prefix when a new offer arrives. */
  list: ["worker", "offers"] as const,
  detail: (id: string) => ["worker", "offers", id] as const,
};

export const offersApi = {
  list: async () => {
    const response = await apiClient.get<{ offers: ApiJobOfferView[] }>(API_ENDPOINTS.OFFERS.LIST);
    return response.offers.map(toOffer);
  },
  get: async (id: string) => {
    const response = await apiClient.get<{ offer: ApiJobOfferView }>(API_ENDPOINTS.OFFERS.DETAIL(id));
    return toOffer(response.offer);
  },
};
