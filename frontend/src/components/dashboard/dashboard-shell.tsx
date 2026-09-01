"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { NavRole } from "@/config/dashboard-navigation";
import { DashboardSidebar } from "./dashboard-sidebar";
import { DashboardTopbar } from "./dashboard-topbar";

const COLLAPSE_KEY = "kaamsetu_sidebar_collapsed";

export interface DashboardShellProps {
  role?: NavRole;
  children: ReactNode;
  contentClassName?: string;
}

/**
 * Frame for every signed-in screen. Phones get the bar at the bottom (mounted by
 * the role layouts) plus a menu; tablets a rail; desktops the full sidebar.
 * Offsets for the sidebar live here only: pages never set their own margins.
 */
export function DashboardShell({ role: propRole, contentClassName, children }: DashboardShellProps) {
  const pathname = usePathname();
  const role: NavRole = propRole ?? (pathname.startsWith("/admin") ? "ADMIN" : pathname.startsWith("/worker") ? "WORKER" : "CUSTOMER");

  // Applied after mount so the server and client markup agree.
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1");
    } catch {
      // storage unavailable: stay expanded
    }
  }, []);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => {
      try {
        localStorage.setItem(COLLAPSE_KEY, prev ? "0" : "1");
      } catch {
        // storage unavailable: the choice lasts for this visit
      }
      return !prev;
    });
  }, []);

  return (
    <div className="min-h-svh">
      <DashboardSidebar role={role} collapsed={collapsed} onToggleCollapsed={toggleCollapsed} />
      <div className={cn("flex min-h-svh flex-col md:pl-[76px] print:!pl-0", !collapsed && "lg:pl-[256px]")}>
        <DashboardTopbar role={role} />
        <div
          className={cn(
            // Bottom padding clears the phone bar and its safe area.
            "mx-auto w-full max-w-[1320px] flex-1 px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-2 sm:px-6 md:pb-12 lg:px-8",
            contentClassName
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
