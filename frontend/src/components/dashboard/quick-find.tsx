"use client";

import { useEffect, useMemo, useState, type KeyboardEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { Search } from "@/components/icons";
import { ToolArt, TRADES } from "@/components/three/tool-art";
import { FIELDS } from "@/components/landing/fields";
import { getNavigationForRole, labelFor, type NavRole } from "@/config/dashboard-navigation";
import { useTranslation } from "@/lib/i18n/i18n-context";
import { cn } from "@/lib/utils";

interface Entry {
  href: string;
  label: string;
  words: string;
  art: ReactNode;
}

/** Jump to any screen, or straight to booking a trade. Opens with Ctrl+K, Cmd+K or "/". */
export function QuickFind({ role }: { role: NavRole }) {
  const { t } = useTranslation();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const typing = (e.target as HTMLElement | null)?.closest?.("input, textarea, select, [contenteditable]");
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !typing)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const entries = useMemo<Entry[]>(() => {
    const screens = getNavigationForRole(role).sections.flatMap((s) =>
      s.items.map((item) => {
        const Icon = item.icon;
        return { href: item.href, label: labelFor(item, t), words: item.fallback, art: <Icon className="h-5 w-5" /> };
      })
    );
    if (role !== "CUSTOMER") return screens;
    const trades = TRADES.map((trade) => ({
      href: `/customer/jobs/new?category=${trade}`,
      label: FIELDS[trade].cta,
      words: `${FIELDS[trade].label} ${FIELDS[trade].problem.join(" ")}`,
      art: <ToolArt trade={trade} sizes="48px" className="h-10 w-10" />,
    }));
    return [...trades, ...screens];
  }, [role, t]);

  const needle = query.trim().toLowerCase();
  const found = entries.filter((e) => `${e.label} ${e.words}`.toLowerCase().includes(needle));
  const index = Math.min(cursor, Math.max(0, found.length - 1));

  const go = (entry?: Entry) => {
    if (!entry) return;
    setOpen(false);
    router.push(entry.href);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = (index + (e.key === "ArrowDown" ? 1 : -1) + found.length) % Math.max(1, found.length);
      setCursor(next);
      document.getElementById(`quick-find-${next}`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(found[index]);
    }
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setQuery("");
        setCursor(0);
      }}
    >
      <Dialog.Trigger className="inline-flex h-11 items-center gap-3 rounded-full px-3 font-medium text-muted-foreground transition-colors hover:text-foreground md:w-72 md:bg-foreground/[0.06] md:px-4" aria-label={t("nav.find", "Find anything")}>
        <Search className="h-5 w-5" />
        <span className="hidden md:inline">{t("nav.find", "Find anything")}</span>
        <kbd className="ml-auto hidden font-sans text-sm md:inline">Ctrl K</kbd>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/60 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-3 top-3 z-50 flex max-h-[min(36rem,calc(100dvh-1.5rem))] flex-col overflow-hidden rounded-3xl bg-popover text-popover-foreground shadow-float data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-4 sm:inset-x-auto sm:left-1/2 sm:top-[12vh] sm:w-[36rem] sm:-translate-x-1/2"
        >
          <Dialog.Title className="sr-only">Find anything</Dialog.Title>
          <label className="flex items-center gap-3 border-b-2 border-foreground/10 px-5">
            <Search className="h-6 w-6 shrink-0" />
            <input
              autoFocus
              role="combobox"
              aria-expanded
              aria-controls="quick-find-list"
              aria-activedescendant={found.length ? `quick-find-${index}` : undefined}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCursor(0);
              }}
              onKeyDown={onKeyDown}
              placeholder={role === "CUSTOMER" ? "Plumber, messages, addresses" : "Where do you want to go?"}
              className="h-16 w-full bg-transparent text-xl font-medium outline-none placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0"
            />
          </label>
          <ul id="quick-find-list" role="listbox" aria-label="Results" className="overflow-y-auto overscroll-contain p-2">
            {found.map((entry, i) => (
              <li
                key={entry.href}
                id={`quick-find-${i}`}
                role="option"
                aria-selected={i === index}
                onPointerMove={() => setCursor(i)}
                onClick={() => go(entry)}
                className={cn("flex min-h-[52px] cursor-pointer items-center gap-4 rounded-xl px-3 text-lg font-medium", i === index && "bg-marigold text-ink")}
              >
                <span className="flex w-10 shrink-0 justify-center">{entry.art}</span>
                {entry.label}
              </li>
            ))}
            {!found.length && <li className="px-3 py-8 text-center text-muted-foreground">Nothing matches &ldquo;{query}&rdquo;.</li>}
          </ul>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
