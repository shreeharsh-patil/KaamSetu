"use client";

import type { ReactNode } from "react";
import { BottomNavigation } from "@/components/layout/bottom-navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { NavRole } from "@/config/dashboard-navigation";
import { AuthGuard } from "@/features/auth/components/auth-guard";
import { useAuth } from "@/features/auth/use-auth";

export default function NotificationsLayout({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const role = user?.role === "WORKER" ? "worker" : user?.role === "ADMIN" || user?.role === "SUPPORT" ? "admin" : "customer";

  return (
    <AuthGuard>
      <DashboardShell role={role.toUpperCase() as NavRole}>{children}</DashboardShell>
      <BottomNavigation role={role} />
    </AuthGuard>
  );
}
