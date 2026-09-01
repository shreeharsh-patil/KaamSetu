import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { JobCreationWizard } from "@/features/customer/components/job-creation-wizard";

export default function NewJobPage() {
  return (
    <Suspense fallback={<Skeleton className="mx-auto h-96 max-w-5xl rounded-3xl" />}>
      <JobCreationWizard />
    </Suspense>
  );
}
