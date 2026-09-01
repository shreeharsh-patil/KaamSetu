"use client";

import { useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, Check } from "@/components/icons";
import { cn } from "@/lib/utils";

type Tone = "done" | "problem";
interface ToastItem {
  id: number;
  tone: Tone;
  message: string;
  action?: { label: string; onClick: () => void };
}

let items: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const EMPTY: ToastItem[] = [];

function set(next: ToastItem[]) {
  items = next;
  listeners.forEach((l) => l());
}

function push(tone: Tone, message: string, action?: ToastItem["action"]) {
  const id = nextId++;
  set([...items.slice(-2), { id, tone, message, action }]);
  setTimeout(() => dismiss(id), action || tone === "problem" ? 7000 : 3500);
}

function dismiss(id: number) {
  set(items.filter((t) => t.id !== id));
}

/** toast.done("Address saved") / toast.problem("Could not save the address. Try again.") */
export const toast = {
  done: (message: string, action?: ToastItem["action"]) => push("done", message, action),
  problem: (message: string, action?: ToastItem["action"]) => push("problem", message, action),
};

export function Toaster() {
  const list = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => items,
    () => EMPTY
  );

  return (
    <div
      aria-live="polite"
      className="no-print pointer-events-none fixed inset-x-0 top-[calc(4.5rem+env(safe-area-inset-top))] z-[70] flex flex-col items-center gap-2 px-4 md:bottom-8 md:top-auto"
    >
      <AnimatePresence>
        {list.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.15 } }}
            className={cn(
              "pointer-events-auto flex min-h-[52px] max-w-md items-center gap-3 rounded-full py-2 pl-2.5 pr-5 text-[15px] font-semibold shadow-float",
              t.tone === "done" ? "bg-ink text-white" : "bg-rani text-white"
            )}
          >
            <span
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                t.tone === "done" ? "bg-marigold text-ink" : "bg-white text-rani"
              )}
            >
              {t.tone === "done" ? <Check className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
            </span>
            {t.message}
            {t.action && (
              <button
                type="button"
                className="ml-1 rounded-full px-1 underline decoration-2 underline-offset-4"
                onClick={() => {
                  t.action?.onClick();
                  dismiss(t.id);
                }}
              >
                {t.action.label}
              </button>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
