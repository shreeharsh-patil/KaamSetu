"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { safeRedirect } from "@/features/auth/safe-redirect";
import { useAuth } from "@/features/auth/use-auth";
import { ApiError } from "@/lib/api/errors";
import { AuthCard, AuthSkeleton } from "@/features/auth/components/auth-card";
import { OtpInputField } from "@/features/auth/components/otp-input-field";
import { formatPhoneDisplay } from "@/features/auth/components/phone-input-field";
import { FormError } from "@/features/auth/components/form-error";

const OTP_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 30;

function VerifyOtpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = safeRedirect(searchParams.get("redirect"));
  // Sign-up has its own endpoint: it saves the name, email and role already typed in.
  const isSignup = searchParams.get("signup") === "1";

  const { pendingPhone, setPendingPhone, verifyOtp, signupVerifyOtp, requestOtp, user } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [otpDigits, setOtpDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(RESEND_COOLDOWN_SECONDS);
  const [isResending, setIsResending] = useState(false);

  const isNavigatingRef = useRef(false);

  useEffect(() => {
    setMounted(true);
    if (!pendingPhone && typeof window !== "undefined") {
      try {
        const stored = sessionStorage.getItem("kaamsetu_pending_phone");
        if (stored) {
          setPendingPhone(stored);
        }
      } catch {
        // Ignore storage access errors
      }
    }
  }, [pendingPhone, setPendingPhone]);

  const effectivePhone =
    pendingPhone ||
    (typeof window !== "undefined"
      ? sessionStorage.getItem("kaamsetu_pending_phone")
      : null);

  // If accessed directly with no pending phone and no active session, redirect to login
  useEffect(() => {
    if (!mounted) return;
    if (!effectivePhone && !user && !isNavigatingRef.current) {
      router.replace("/login");
    }
  }, [mounted, effectivePhone, user, router]);

  // Resend cooldown countdown
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const submitOtp = async (otpString: string) => {
    if (!effectivePhone || isNavigatingRef.current || isLoading) return;

    try {
      setIsLoading(true);
      setError(null);
      isNavigatingRef.current = true;

      const requestedRole = typeof window !== "undefined"
        ? sessionStorage.getItem("kaamsetu_pending_role")
        : null;

      const verifiedUser = await (isSignup ? signupVerifyOtp : verifyOtp)(effectivePhone, otpString);

      if (typeof window !== "undefined") {
        sessionStorage.removeItem("kaamsetu_pending_role");
      }

      // Check if user requires profile completion (legacy accounts)
      if (verifiedUser.requiresProfileCompletion) {
        router.replace(`/complete-profile${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ""}`);
        return;
      }

      // Custom redirect query param
      if (redirect) {
        router.replace(redirect);
        return;
      }

      // Role-based redirects
      if (requestedRole === "worker" && verifiedUser.role === "CUSTOMER") {
        router.replace("/worker/onboarding");
      } else if (verifiedUser.role === "WORKER") {
        router.replace(isSignup ? "/worker/onboarding" : "/worker");
      } else if (verifiedUser.role === "ADMIN" || verifiedUser.role === "SUPPORT") {
        router.replace("/admin");
      } else {
        router.replace("/customer");
      }
    } catch (err) {
      isNavigatingRef.current = false;
      if (err instanceof ApiError) {
        setError(err.message || "Invalid or expired verification code.");
      } else {
        setError("Network failure. Please check your connection and try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || !effectivePhone || isResending) return;

    try {
      setIsResending(true);
      setError(null);
      await requestOtp(effectivePhone);
      setCountdown(RESEND_COOLDOWN_SECONDS);
      setOtpDigits(Array(OTP_LENGTH).fill(""));
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message || "Failed to resend code. Please try again.");
      } else {
        setError("Network error. Please try again.");
      }
    } finally {
      setIsResending(false);
    }
  };

  if (!mounted || !effectivePhone) {
    return <AuthSkeleton />;
  }

  const isComplete = otpDigits.every((d) => d.length === 1);
  const formattedPhone = effectivePhone.startsWith("+91")
    ? `+91 ${formatPhoneDisplay(effectivePhone.slice(3))}`
    : effectivePhone;

  return (
    <AuthCard
      title="Enter the code"
      backHref="/login"
      subtitle={
        <p>
          Sent by SMS to <span className="whitespace-nowrap font-bold tabular-nums text-foreground">{formattedPhone}</span>.{" "}
          <Link href="/login" className="font-semibold underline decoration-accent decoration-2 underline-offset-4">
            Change number
          </Link>
        </p>
      }
    >
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (isComplete) submitOtp(otpDigits.join(""));
        }}
      >
        <OtpInputField
          value={otpDigits}
          onChange={(digits) => {
            setOtpDigits(digits);
            if (error) setError(null);
          }}
          onComplete={(fullCode) => submitOtp(fullCode)}
          disabled={isLoading}
          error={Boolean(error)}
        />
        <FormError message={error} />
        <Button type="submit" size="lg" className="w-full" disabled={!isComplete} isLoading={isLoading}>
          {isLoading ? "Checking code" : "Confirm code"}
        </Button>
      </form>

      <div className="flex min-h-touch items-center">
        {countdown > 0 ? (
          <p className="text-muted-foreground">
            You can ask for a new code in <span className="font-bold tabular-nums text-foreground">{countdown} s</span>
          </p>
        ) : (
          <Button type="button" variant="outline" onClick={handleResend} isLoading={isResending}>
            Send a new code
          </Button>
        )}
      </div>

      {process.env.NODE_ENV !== "production" && <p className="text-sm text-muted-foreground">Dev OTP: 123456</p>}
    </AuthCard>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <VerifyOtpContent />
    </Suspense>
  );
}
