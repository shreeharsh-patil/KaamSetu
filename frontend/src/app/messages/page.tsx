import { Suspense } from "react";
import { Inbox } from "@/features/messaging/components/inbox";

export default function MessagesListPage() {
  return (
    <Suspense fallback={<div className="skeleton mx-auto h-80 w-full max-w-3xl rounded-3xl" />}>
      <Inbox />
    </Suspense>
  );
}
