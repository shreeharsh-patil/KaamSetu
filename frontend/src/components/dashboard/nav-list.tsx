"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { getNavigationForRole, labelFor, resolveActiveNav, type NavRole } from "@/config/dashboard-navigation";
import { useUnreadConversations } from "@/features/messaging/use-unread-conversations";
import { useNotifications } from "@/features/notifications/use-notifications";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useTranslation } from "@/lib/i18n/i18n-context";
import { cn } from "@/lib/utils";

/** The links on the green shutter: in the sidebar, and in the phone menu. */
export function NavList({ role, rail = false, layoutId, onNavigate }: { role: NavRole; rail?: boolean; layoutId: string; onNavigate?: () => void }) {
  const pathname = usePathname();
  const { t } = useTranslation();
  const { data: messages = 0 } = useUnreadConversations();
  const { data: notifications = 0 } = useNotifications();
  const { sections } = getNavigationForRole(role);
  const activeHref = resolveActiveNav(pathname, sections.flatMap((s) => s.items));
  const counts: Record<string, number> = { "/messages": messages, "/notifications": notifications };

  return (
    <div className="flex flex-col gap-5">
      {sections.map((section) => (
        <ul key={section.labelKey} aria-label={t(section.labelKey, section.fallbackLabel)} className="flex flex-col gap-0.5">
          {section.items.map((item) => {
            const active = item.href === activeHref;
            const Icon = item.icon;
            const label = labelFor(item, t);
            const count = counts[item.href] ?? 0;
            const link = (
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                aria-label={rail ? label : undefined}
                className={cn(
                  "relative flex h-11 items-center gap-3 rounded-full px-4 font-semibold transition-colors focus-visible:ring-marigold focus-visible:ring-offset-0",
                  rail && "w-11 justify-center px-0",
                  active ? "text-ink" : "text-white/80 hover:bg-white/10 hover:text-white"
                )}
              >
                {active && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-full bg-marigold" />}
                <Icon className="relative h-5 w-5 shrink-0" />
                {!rail && <span className="relative truncate">{label}</span>}
                {count > 0 && (
                  <span
                    className={cn(
                      "relative flex h-6 min-w-6 items-center justify-center rounded-full bg-rani px-1.5 text-sm font-bold tabular-nums text-white",
                      rail ? "absolute -right-1 -top-1 h-5 min-w-5 px-1 text-xs" : "ml-auto"
                    )}
                  >
                    {count > 99 ? "99+" : count}
                    <span className="sr-only"> unread</span>
                  </span>
                )}
              </Link>
            );
            return (
              <li key={item.href}>
                {rail ? (
                  <Tooltip>
                    <TooltipTrigger asChild>{link}</TooltipTrigger>
                    <TooltipContent side="right">{label}</TooltipContent>
                  </Tooltip>
                ) : (
                  link
                )}
              </li>
            );
          })}
        </ul>
      ))}
    </div>
  );
}
