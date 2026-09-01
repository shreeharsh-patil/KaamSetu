"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "../use-auth";
import { LoadingSkeleton } from "@/components/feedback/loading-skeleton";
import { ForbiddenState } from "@/components/feedback/forbidden-state";
import type { UserRole } from "../types";

export interface AuthGuardProps {
  children: ReactNode;
  requiredRole?: UserRole;
  allowedRoles?: UserRole[];
  fallbackUrl?: string;
}

export function AuthGuard({
  children,
  requiredRole,
  allowedRoles,
  fallbackUrl = "/login",
}: AuthGuardProps) {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      // Keep the query: a booking link carries the trade and the worker in it.
      const back = pathname + window.location.search;
      router.replace(`${fallbackUrl}?redirect=${encodeURIComponent(back)}`);
    }
  }, [isLoading, isAuthenticated, router, pathname, fallbackUrl]);

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (!isAuthenticated) {
    return null;
  }

  const permittedRoles = allowedRoles ?? (requiredRole ? [requiredRole] : undefined);
  if (permittedRoles && (!user || !permittedRoles.includes(user.role))) {
    return (
      <div className="py-12">
        <ForbiddenState
          description={`You are signed in as a ${(user?.role || "user").toLowerCase()}. This page is for ${permittedRoles.join(" or ").toLowerCase()} accounts.`}
          requiredRole={permittedRoles.join(" or ")}
          currentRole={user?.role}
          onLogout={logout}
        />
      </div>
    );
  }

  return <>{children}</>;
}
