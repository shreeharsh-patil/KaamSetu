"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/use-auth";
import { Hero } from "@/components/landing/hero";
import { Journey } from "@/components/landing/journey";
import { People } from "@/components/landing/people";
import { Voices } from "@/components/landing/voices";
import { Earn } from "@/components/landing/earn";
import { Promises } from "@/components/landing/promises";

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const isStaff = isAuthenticated && (user?.role === "ADMIN" || user?.role === "SUPPORT");

  // Staff have no use for the marketing page.
  useEffect(() => {
    if (isStaff) router.replace("/admin");
  }, [isStaff, router]);

  if (isStaff) return null;

  return (
    <>
      <Hero />
      <Journey />
      <People />
      <Voices />
      <Earn />
      <Promises />
    </>
  );
}
