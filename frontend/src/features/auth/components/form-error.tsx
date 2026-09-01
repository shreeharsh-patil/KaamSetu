import { AlertCircle } from "@/components/icons";

/** A problem with the whole form, announced as soon as it appears. */
export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="flex gap-2.5 rounded-xl border-2 border-destructive/40 p-3 font-semibold text-destructive">
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
      <span>{message}</span>
    </p>
  );
}
