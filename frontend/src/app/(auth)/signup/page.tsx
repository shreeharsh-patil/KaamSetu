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
import { NameFields } from "@/features/auth/components/name-fields";
import { AuthFooter } from "@/features/auth/components/auth-footer";
import { FormError } from "@/features/auth/components/form-error";

type Field = "first" | "last" | "phone" | "email";

function SignupContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = safeRedirect(searchParams.get("redirect"));

  const { signupRequestOtp } = useAuth();

  const [role, setRole] = useState<AuthRole>(searchParams.get("role") === "WORKER" ? "WORKER" : "CUSTOMER");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<{ field: Field; message: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const validate = (): { field: Field; message: string } | null => {
    const fail = (field: Field, message: string) => ({ field, message });
    if (!firstName.trim()) return fail("first", "Enter your first name");
    if (firstName.trim().length > 50) return fail("first", "First name must be under 50 characters");
    if (!lastName.trim()) return fail("last", "Enter your last name");
    if (lastName.trim().length > 50) return fail("last", "Last name must be under 50 characters");

    const cleaned = phoneNumber.replace(/\D/g, "");
    if (!cleaned) return fail("phone", "Enter your mobile number");
    if (cleaned.length !== 10) return fail("phone", "Enter a valid 10-digit mobile number");
    if (!/^[6-9]/.test(cleaned)) return fail("phone", "Indian mobile numbers must start with 6, 7, 8, or 9");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) return fail("email", "Enter your email address");
    if (!emailRegex.test(email.trim())) return fail("email", "Enter a valid email address");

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

      const cleaned = phoneNumber.replace(/\D/g, "");
      const formattedPhone = `+91${cleaned}`;

      await signupRequestOtp({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        phone: formattedPhone,
        role,
      });

      const targetUrl = `/verify-otp?signup=1${redirect ? `&redirect=${encodeURIComponent(redirect)}` : ""}`;
      router.push(targetUrl);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.isConflict()) {
          setError(err.message || "An account with this phone or email already exists. Please sign in instead.");
        } else if (err.isRateLimited()) {
          setError("Too many requests. Please wait a minute before requesting another code.");
        } else {
          setError(err.message || "Failed to start registration. Please check your information.");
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
  const errorFor = (field: Field) => (fieldError?.field === field ? fieldError.message : undefined);

  return (
    <AuthCard title="Create your account" subtitle="We confirm your phone with a code." backHref="/login">
      <RoleSelector value={role} onChange={setRole} disabled={isLoading} />

      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <NameFields
          firstName={firstName}
          lastName={lastName}
          onFirstName={edit(setFirstName)}
          onLastName={edit(setLastName)}
          firstError={errorFor("first")}
          lastError={errorFor("last")}
          disabled={isLoading}
          autoFocus
        />
        <PhoneInputField value={phoneNumber} onChange={edit(setPhoneNumber)} error={errorFor("phone")} disabled={isLoading} />
        <EmailInputField
          value={email}
          onChange={edit(setEmail)}
          error={errorFor("email")}
          disabled={isLoading}
          helperText="For booking receipts and account updates."
        />

        {role === "WORKER" && (
          <p className="rounded-xl bg-sky p-3.5 text-sm font-medium text-ink">
            After your phone is confirmed you choose your skills, how far you travel and how you get paid.
          </p>
        )}

        <FormError message={error} />

        <Button type="submit" size="lg" className="w-full" isLoading={isLoading}>
          {isLoading ? "Sending code" : "Send code"}
        </Button>
      </form>

      <AuthFooter mode="signup" redirect={redirect} />
    </AuthCard>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <SignupContent />
    </Suspense>
  );
}
