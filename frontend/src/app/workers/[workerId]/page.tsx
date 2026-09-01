"use client";

import { Suspense, use } from "react";
import { ProfileSkeleton, ProfileView } from "@/features/directory/profile/profile-view";

export default function WorkerPublicProfilePage({ params }: { params: Promise<{ workerId: string }> }) {
  const { workerId } = use(params);

  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl px-4 py-4 sm:px-6">
          <ProfileSkeleton />
        </div>
      }
    >
      <ProfileView workerId={workerId} />
    </Suspense>
  );
}
