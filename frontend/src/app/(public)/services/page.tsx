import type { Metadata } from "next";
import { ServicesView } from "@/features/directory/services/services-view";

export const metadata: Metadata = {
  title: "Services",
  description: "The trades you can book on KaamSetu and the work each one covers.",
};

export default function ServicesDirectoryPage() {
  return <ServicesView />;
}
