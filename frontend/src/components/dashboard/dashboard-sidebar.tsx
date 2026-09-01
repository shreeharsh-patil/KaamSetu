"use client";

import Link from "next/link";
import { PanelLeftClose, PanelLeftOpen } from "@/components/icons";
import { BrandMark, Wordmark } from "@/components/shared/brand-mark";
import { ToolArt } from "@/components/three/tool-art";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { NavRole } from "@/config/dashboard-navigation";
import { cn } from "@/lib/utils";
import { NavList } from "./nav-list";

export const ROLE_HOME: Record<NavRole, string> = { CUSTOMER: "/customer", WORKER: "/worker", ADMIN: "/admin" };

/** A painted shop shutter. Full width on desktop, a narrow rail on tablets, absent on phones. */
export function DashboardSidebar({ role, collapsed, onToggleCollapsed }: { role: NavRole; collapsed: boolean; onToggleCollapsed: () => void }) {
  return (
    <TooltipProvider delayDuration={150}>
      <aside
        className={cn(
          "no-print fixed inset-y-0 left-0 z-40 hidden w-[76px] flex-col overflow-hidden bg-enamel text-white md:flex",
          !collapsed && "lg:w-[256px]"
        )}
      >
        <Link href={ROLE_HOME[role]} className="flex h-[76px] shrink-0 items-center gap-3 px-[18px] focus-visible:ring-marigold focus-visible:ring-offset-0" aria-label="KaamSetu">
          <BrandMark size={38} className={cn("shrink-0", !collapsed && "lg:hidden")} />
          {!collapsed && <Wordmark className="hidden text-[1.75rem] lg:inline-flex" />}
        </Link>

        <nav aria-label="Main" className="scrollbar-hide flex-1 overflow-y-auto pt-3">
          <div className={cn("px-4", !collapsed && "lg:hidden")}>
            <NavList role={role} rail layoutId="nav-rail" />
          </div>
          {!collapsed && (
            <div className="hidden px-3 lg:block">
              <NavList role={role} layoutId="nav-side" />
            </div>
          )}
        </nav>

        <div className="relative hidden h-28 shrink-0 lg:block">
          {!collapsed && <ToolArt trade="general-handyman" sizes="200px" className="absolute -bottom-9 -left-5 h-40 w-40" />}
          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-label={collapsed ? "Widen the menu" : "Narrow the menu"}
            aria-expanded={!collapsed}
            className={cn(
              "absolute bottom-4 flex h-11 w-11 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white focus-visible:ring-marigold focus-visible:ring-offset-0",
              collapsed ? "left-4" : "right-3"
            )}
          >
            {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
          </button>
        </div>
      </aside>
    </TooltipProvider>
  );
}
