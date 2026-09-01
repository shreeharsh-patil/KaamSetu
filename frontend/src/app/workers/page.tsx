import type { Metadata } from "next";
import { Suspense } from "react";
import { DirectoryView } from "@/features/directory/directory-view";

export const metadata: Metadata = {
  title: "Find a worker",
  description: "Search tradespeople in Goa by trade, distance, rating and hourly rate.",
};

export default function WorkersPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl space-y-4 px-4 py-4 sm:px-6 sm:py-8">
          <div className="skeleton h-52 rounded-3xl" />
          <div className="skeleton h-32" />
        </div>
      }
    >
      <DirectoryView />
    </Suspense>
  );
}
