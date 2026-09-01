"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { Mic, X } from "@/components/icons";
import { useAuth } from "@/features/auth/use-auth";
import { VoiceBookingFlow } from "@/features/voice-booking/components/voice-booking-flow";
import { cn } from "@/lib/utils";

// Only where someone might be about to book, and where nothing else needs the corner.
const ROUTES = ["/services", "/customer", "/customer/jobs"];

/** True while the button would be in the way: scrolling down, or at the end of the page. */
function useOutOfTheWay(pathname: string) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    setHidden(false);
    const onScroll = () => {
      const y = window.scrollY;
      const nearEnd = y > 0 && window.innerHeight + y >= document.documentElement.scrollHeight - 160;
      if (nearEnd) setHidden(true);
      else if (Math.abs(y - last) > 6) setHidden(y > last && y > 120);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  return hidden;
}

export function VoiceAssistantFAB() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const hidden = useOutOfTheWay(pathname);

  const allowed = ROUTES.includes(pathname) || pathname.startsWith("/services/");
  if (!allowed || (user && user.role !== "CUSTOMER")) return null;

  return (
    <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
      <Dialog.Trigger
        aria-label="Book by voice"
        className={cn(
          "fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-30 hidden h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-float transition-[transform,opacity] duration-200 md:bottom-6 md:right-6 md:flex",
          hidden && "pointer-events-none translate-y-4 opacity-0 focus-visible:pointer-events-auto focus-visible:translate-y-0 focus-visible:opacity-100"
        )}
      >
        <Mic className="h-5 w-5" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/70 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 max-h-[92dvh] overflow-y-auto overscroll-contain rounded-t-[28px] bg-card pb-[env(safe-area-inset-bottom)] text-card-foreground shadow-float data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-[30rem] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[28px]">
          <div className="flex items-center justify-between gap-3 px-5 pt-4 sm:px-7">
            <Dialog.Title className="text-2xl font-bold tracking-tight">Book by voice</Dialog.Title>
            <Dialog.Close
              aria-label="Close"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-muted hover:bg-foreground/15"
            >
              <X className="h-5 w-5" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="px-5 text-muted-foreground sm:px-7">
            Say what is wrong, where, and how soon.
          </Dialog.Description>
          {/* Unmounts on close, which stops the microphone and starts fresh next time. */}
          <VoiceBookingFlow onLeave={() => setIsOpen(false)} recorder={{ title: "", description: "" }} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
