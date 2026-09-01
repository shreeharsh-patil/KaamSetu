const REPLIES: Record<"WORKER" | "CUSTOMER", string[]> = {
  WORKER: [
    "I am on my way",
    "I will reach in 15 minutes",
    "I am at your door",
    "Can you send a photo of the problem?",
    "The work is done",
  ],
  CUSTOMER: [
    "Please call when you arrive",
    "When will you reach?",
    "I am at home now",
    "I will be a little late",
    "Please bring the parts needed",
  ],
};

export function QuickReplies({ role, onPick }: { role?: string; onPick: (text: string) => void }) {
  if (role !== "WORKER" && role !== "CUSTOMER") return null;
  return (
    <ul aria-label="Quick replies" className="scrollbar-hide -mx-3 flex gap-2 overflow-x-auto px-3 pb-2">
      {REPLIES[role].map((reply) => (
        <li key={reply} className="shrink-0">
          <button
            type="button"
            onClick={() => onPick(reply)}
            className="h-10 rounded-full border-2 border-foreground/15 bg-card px-4 text-sm font-semibold hover:border-foreground/40 active:scale-[0.97]"
          >
            {reply}
          </button>
        </li>
      ))}
    </ul>
  );
}
