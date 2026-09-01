"use client";

import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "@/components/icons";

/** Row details: slides in from the right on wide screens, up from the bottom on phones. */
export function DetailSheet({
  open,
  onClose,
  title,
  description,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/60 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          {...(description ? {} : { "aria-describedby": undefined })}
          className="fixed inset-x-0 bottom-0 z-50 flex max-h-[90dvh] flex-col rounded-t-3xl bg-card text-card-foreground shadow-float duration-300 ease-settle data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[30rem] md:rounded-none md:rounded-l-3xl md:data-[state=closed]:slide-out-to-right md:data-[state=closed]:slide-out-to-bottom-0 md:data-[state=open]:slide-in-from-right md:data-[state=open]:slide-in-from-bottom-0"
        >
          <div className="flex items-start gap-3 px-5 pb-3 pt-5 sm:px-6">
            <div className="min-w-0 flex-1">
              <Dialog.Title className="break-words text-2xl font-bold leading-tight tracking-tight">{title}</Dialog.Title>
              {description && (
                <Dialog.Description className="mt-1 text-sm text-muted-foreground">{description}</Dialog.Description>
              )}
            </div>
            <Dialog.Close
              aria-label="Close"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-muted hover:bg-foreground/15"
            >
              <X className="h-5 w-5" />
            </Dialog.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6 sm:px-6">{children}</div>
          {footer && (
            <div className="flex flex-wrap justify-end gap-2 border-t border-border px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
              {footer}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Label and value rows. Skips anything with no value. */
export function Facts({ items }: { items: Array<[string, ReactNode]> }) {
  return (
    <dl className="divide-y divide-border">
      {items
        .filter(([, value]) => value !== null && value !== undefined && value !== "")
        .map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-4 py-2.5">
            <dt className="shrink-0 text-sm text-muted-foreground">{label}</dt>
            <dd className="min-w-0 break-words text-right font-medium">{value}</dd>
          </div>
        ))}
    </dl>
  );
}

export function SheetSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-5">
      <h3 className="mb-1.5 font-bold">{title}</h3>
      {children}
    </section>
  );
}

export function EvidenceLinks({ links }: { links: Array<{ url: string; label?: string }> }) {
  return (
    <ul className="space-y-1.5">
      {links.map((link, i) => (
        <li key={link.url + i}>
          {/^https?:\/\//i.test(link.url) ? (
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline decoration-accent decoration-2 underline-offset-4"
            >
              {link.label ?? `Attachment ${i + 1}`}
            </a>
          ) : (
            <p>
              <span className="font-semibold">{link.label ?? `Attachment ${i + 1}`}</span>
              <span className="text-muted-foreground"> has no file that can be opened.</span>
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
