import type { Metadata } from "next";
import { PriceGuideView } from "@/features/directory/price-guide/price-guide-view";

export const metadata: Metadata = {
  title: "What jobs cost",
  description: "Typical job prices for each trade, from finished KaamSetu jobs in Goa.",
};

export default function PricesPage() {
  return <PriceGuideView />;
}
