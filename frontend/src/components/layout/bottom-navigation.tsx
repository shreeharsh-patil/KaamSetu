"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { dashboardNavigation, labelFor, resolveActiveNav, type NavItem, type NavRole } from "@/config/dashboard-navigation";
import { useUnreadConversations } from "@/features/messaging/use-unread-conversations";
import { useTranslation } from "@/lib/i18n/i18n-context";
import { cn } from "@/lib/utils";

/** Phone bar. Destinations come from the same config as the sidebar. */
export function BottomNavigation({ role = "customer" }: { role?: "customer" | "worker" | "admin" }) {
  const pathname = usePathname();
  const { t } = useTranslation();
  const { data: unread = 0 } = useUnreadConversations();
  const nav = dashboardNavigation[role.toUpperCase() as NavRole];
  const all = nav.sections.flatMap((s) => s.items);
  const find = (href: string) => all.find((i) => i.href === href);
  const items = nav.mobileHrefs.map(find).filter((i): i is NavItem => Boolean(i));
  const action = nav.mobileAction ? find(nav.mobileAction) : undefined;
  const activeHref = resolveActiveNav(pathname, action ? [...items, action] : items);

  // The booking flow has its own bar with Back and Next.
  if (action && pathname === action.href) return null;

  const slots: Array<NavItem | "action"> = action ? [...items.slice(0, 2), "action", ...items.slice(2)] : items;

  return (
    <nav aria-label="Quick links" className="no-print fixed inset-x-0 bottom-0 z-40 border-t-2 border-foreground/10 bg-background pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="grid h-[68px]" style={{ gridTemplateColumns: `repeat(${slots.length}, minmax(0, 1fr))` }}>
        {slots.map((slot) => {
          if (slot === "action") {
            const Icon = action!.icon;
            return (
              <li key="action" className="flex justify-center">
                <Link
                  href={action!.href}
                  aria-label={labelFor(action!, t)}
                  className="-mt-5 flex h-16 w-16 items-center justify-center rounded-full bg-marigold text-ink ring-[6px] ring-background transition-transform active:scale-95"
                >
                  <Icon className="h-8 w-8" />
                </Link>
              </li>
            );
          }
          const Icon = slot.icon;
          const active = slot.href === activeHref;
          return (
            <li key={slot.href}>
              <Link
                href={slot.href}
                aria-current={active ? "page" : undefined}
                className={cn("relative flex h-full flex-col items-center justify-center gap-0.5 text-xs font-semibold", active ? "text-foreground" : "text-muted-foreground")}
              >
                {active && <motion.span layoutId="bottom-nav" className="absolute top-[-2px] h-1 w-10 rounded-b-full bg-primary" />}
                <span className="relative">
                  <Icon className="h-6 w-6" />
                  {slot.href === "/messages" && unread > 0 && (
                    <span className="absolute -right-2.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rani px-1 text-[11px] font-bold tabular-nums text-white">
                      {unread > 99 ? "99+" : unread}
                      <span className="sr-only"> unread</span>
                    </span>
                  )}
                </span>
                <span className="max-w-full truncate px-1">{labelFor(slot, t)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
