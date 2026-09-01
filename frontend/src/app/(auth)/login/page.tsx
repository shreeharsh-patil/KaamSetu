"use client";

import { useState, Suspense, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { safeRedirect } from "@/features/auth/safe-redirect";
import { useAuth } from "@/features/auth/use-auth";
import { ApiError } from "@/lib/api/errors";
import { AuthCard, AuthSkeleton } from "@/features/auth/components/auth-card";
import { RoleSelector, type AuthRole } from "@/features/auth/components/role-selector";
import { PhoneInputField } from "@/features/auth/components/phone-input-field";
import { EmailInputField } from "@/features/auth/components/email-input-field";
import { AuthFooter } from "@/features/auth/components/auth-footer";
import { FormError } from "@/features/auth/components/form-error";
import { isValidIndianPhone, toIndianE164 } from "@/features/auth/phone";
import { cn } from "@/lib/utils";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = safeRedirect(searchParams.get("redirect"));

  const { requestOtp } = useAuth();

  const [role, setRole] = useState<AuthRole>("CUSTOMER");
  const [authMethod, setAuthMethod] = useState<"phone" | "email">("phone");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const validate = (): string | null => {
    if (authMethod === "phone") {
      if (!phoneNumber) return "Enter your 10-digit mobile number";
      if (!isValidIndianPhone(phoneNumber)) return "Enter a valid 10-digit mobile number starting with 6, 7, 8, or 9";
      return null;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) return "Enter your email address";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) return "Please enter a valid email address";
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    const validationError = validate();
    if (validationError) {
      setFieldError(validationError);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      setFieldError(null);

      const targetIdentifier =
        authMethod === "phone"
          ? toIndianE164(phoneNumber)
          : email.trim().toLowerCase();

      // Pass role preference ('customer' | 'worker') to requestOtp
      await requestOtp(targetIdentifier, role.toLowerCase() as "customer" | "worker");

      const targetUrl = `/verify-otp${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ""}`;
      router.push(targetUrl);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.isNotFound()) {
          setError("No account found with this email. Please create an account.");
        } else if (err.isRateLimited()) {
          setError("Too many requests. Please wait a moment before trying again.");
        } else if (err.isForbidden()) {
          setError(err.message || "Your account has been deactivated or suspended.");
        } else {
          setError(err.message || "We couldn't send the code. Please try again.");
        }
      } else {
        setError("Network error. Please check your connection and try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const edit = (set: (v: string) => void) => (value: string) => {
    set(value);
    setError(null);
    setFieldError(null);
  };

  return (
    <AuthCard title="Sign in" subtitle="No password. We send a code to your phone." backHref="/">
      <RoleSelector value={role} onChange={setRole} disabled={isLoading} />

      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <div role="group" aria-label="Sign in with" className="grid grid-cols-2 gap-1 rounded-full bg-muted p-1">
          {(["phone", "email"] as const).map((method) => (
            <button
              key={method}
              type="button"
              aria-pressed={authMethod === method}
              disabled={isLoading}
              onClick={() => {
                setAuthMethod(method);
                setError(null);
                setFieldError(null);
              }}
              className={cn(
                "h-10 rounded-full text-sm font-bold transition-colors",
                authMethod === method ? "bg-card text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {method === "phone" ? "Mobile number" : "Email"}
            </button>
          ))}
        </div>

        {authMethod === "phone" ? (
          <PhoneInputField value={phoneNumber} onChange={edit(setPhoneNumber)} error={fieldError} disabled={isLoading} autoFocus />
        ) : (
          <EmailInputField value={email} onChange={edit(setEmail)} error={fieldError} disabled={isLoading} autoFocus />
        )}

        <FormError message={error} />

        <Button type="submit" size="lg" className="w-full" isLoading={isLoading}>
          {isLoading ? "Sending code" : "Send code"}
        </Button>
      </form>

      <AuthFooter mode="login" redirect={redirect} />
    </AuthCard>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <LoginContent />
    </Suspense>
  );
}
