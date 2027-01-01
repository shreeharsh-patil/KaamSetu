"use client";

import { useState, Suspense, useEffect, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2 } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { safeRedirect } from "@/features/auth/safe-redirect";
import { useAuth } from "@/features/auth/use-auth";
import { CUSTOMER_PROFILE_KEY } from "@/features/customer/api";
import { ApiError } from "@/lib/api/errors";
import { AuthCard, AuthSkeleton } from "@/features/auth/components/auth-card";
import { NameFields } from "@/features/auth/components/name-fields";
import { EmailInputField } from "@/features/auth/components/email-input-field";
import { FormError } from "@/features/auth/components/form-error";

function CompleteProfileContent() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const redirect = safeRedirect(searchParams.get("redirect"));
  const isEditMode = searchParams.get("edit") === "1";

  const { user, completeProfile, isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.replace("/login");
      return;
    }

    if (user) {
      if (user.firstName) setFirstName(user.firstName);
      if (user.lastName) setLastName(user.lastName);
      if (user.email) setEmail(user.email);

      // If user profile is already complete, redirect to appropriate dashboard
      if (!isEditMode && user.firstName && user.lastName && user.email) {
        if (redirect) {
          router.replace(redirect);
        } else if (user.role === "WORKER") {
          router.replace("/worker");
        } else if (user.role === "ADMIN" || user.role === "SUPPORT") {
          router.replace("/admin");
        } else {
          router.replace("/customer");
        }
      }
    }
  }, [user, isAuthenticated, isAuthLoading, router, redirect, isEditMode]);

  const validate = (): string | null => {
    if (!firstName.trim()) return "First name is required";
    if (firstName.trim().length > 50) return "First name cannot exceed 50 characters";
    if (!lastName.trim()) return "Last name is required";
    if (lastName.trim().length > 50) return "Last name cannot exceed 50 characters";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) return "Email address is required";
    if (!emailRegex.test(email.trim())) return "Please enter a valid email address";

    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      const updatedUser = await completeProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
      });

      void queryClient.invalidateQueries({ queryKey: CUSTOMER_PROFILE_KEY });

      // Role-based redirect
      if (isEditMode) {
        router.replace(user?.role === "WORKER" ? "/worker/profile" : "/customer/profile");
      } else if (redirect) {
        router.replace(redirect);
      } else if (updatedUser.role === "WORKER") {
        router.replace("/worker");
      } else if (updatedUser.role === "ADMIN" || updatedUser.role === "SUPPORT") {
        router.replace("/admin");
      } else {
        router.replace("/customer");
      }
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.isConflict()) {
          setError("This email address is already in use by another account.");
        } else {
          setError(err.message || "Failed to update profile. Please try again.");
        }
      } else {
        setError("Network failure. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isAuthLoading) {
    return <AuthSkeleton />;
  }

  const edit = (set: (v: string) => void) => (value: string) => {
    set(value);
    setError(null);
  };

  return (
    <AuthCard
      title={isEditMode ? "Your details" : "One last step"}
      subtitle={isEditMode ? "Shown across your account." : "Add your name and email to finish."}
      backHref={isEditMode ? (user?.role === "WORKER" ? "/worker/profile" : "/customer/profile") : "/"}
    >
      {user?.phoneNumber && (
        <p className="flex items-center gap-2 font-semibold">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
          <span>
            <span className="tabular-nums">{user.phoneNumber}</span> is confirmed
          </span>
        </p>
      )}

      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <NameFields
          firstName={firstName}
          lastName={lastName}
          onFirstName={edit(setFirstName)}
          onLastName={edit(setLastName)}
          disabled={isSubmitting}
          autoFocus
        />
        <EmailInputField
          value={email}
          onChange={edit(setEmail)}
          disabled={isSubmitting}
          helperText="For invoices and booking confirmations."
        />
        <FormError message={error} />
        <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
          {isEditMode ? "Save changes" : "Save and continue"}
        </Button>
      </form>
    </AuthCard>
  );
}

export default function CompleteProfilePage() {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <CompleteProfileContent />
    </Suspense>
  );
}
