"use client";

import { useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { Bell, Menu, X } from "@/components/icons";
import { Wordmark } from "@/components/shared/brand-mark";
import { LanguageSelector } from "@/components/shared/language-selector";
import type { NavRole } from "@/config/dashboard-navigation";
import { useNotifications } from "@/features/notifications/use-notifications";
import { AccountMenu } from "./account-menu";
import { ROLE_HOME } from "./dashboard-sidebar";
import { NavList } from "./nav-list";
import { QuickFind } from "./quick-find";

/** Tools that apply on every screen. Each page carries its own title. */
export function DashboardTopbar({ role }: { role: NavRole }) {
  const { data: unread = 0 } = useNotifications();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-30 flex h-16 shrink-0 items-center gap-1 bg-background px-4 sm:px-6 md:h-[76px] lg:px-8">
      <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
        <Dialog.Trigger aria-label="Open menu" className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full md:hidden">
          <Menu className="h-6 w-6" />
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/60 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed inset-y-0 left-0 z-50 flex w-[min(20rem,86vw)] flex-col overflow-y-auto overscroll-contain bg-enamel px-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-white duration-300 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left"
          >
            <div className="flex h-16 shrink-0 items-center gap-3 px-2">
              <Dialog.Title asChild>
                <span>
                  <Wordmark />
                </span>
              </Dialog.Title>
              <Dialog.Close aria-label="Close menu" className="ml-auto flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10">
                <X className="h-6 w-6" />
              </Dialog.Close>
            </div>
            <nav aria-label="All screens" className="pt-2">
              <NavList role={role} layoutId="nav-drawer" onNavigate={() => setMenuOpen(false)} />
            </nav>
            <LanguageSelector className="mt-6 h-12 self-start border-0 bg-white/10 px-4 text-white hover:bg-white/20" />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <Link href={ROLE_HOME[role]} className="rounded-lg md:hidden" aria-label="KaamSetu">
        <Wordmark />
      </Link>

      <div className="ml-auto flex items-center gap-1 md:ml-0 md:flex-1">
        <QuickFind role={role} />
        <div className="hidden flex-1 md:block" />
        <LanguageSelector className="hidden border-0 bg-transparent md:inline-flex" />
        <Link
          href="/notifications"
          aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
          className="relative mr-1 flex h-11 w-11 items-center justify-center rounded-full hover:bg-foreground/[0.07]"
        >
          <Bell className="h-6 w-6" />
          {unread > 0 && (
            <span aria-hidden className="absolute right-0 top-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-rani px-1 text-xs font-bold tabular-nums text-white">
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </Link>
        <AccountMenu />
      </div>
    </header>
  );
}
