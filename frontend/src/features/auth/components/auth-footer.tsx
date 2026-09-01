"use client";

import Link from "next/link";

interface AuthFooterProps {
  mode: "login" | "signup";
  redirect?: string;
}

const strong = "font-bold text-foreground underline decoration-accent decoration-2 underline-offset-4";
const legal = "underline underline-offset-2 hover:text-foreground";

export function AuthFooter({ mode, redirect }: AuthFooterProps) {
  const query = redirect ? `?redirect=${encodeURIComponent(redirect)}` : "";

  return (
    <div className="space-y-3 border-t border-border pt-5">
      <p className="text-muted-foreground">
        {mode === "login" ? "New to KaamSetu? " : "Already have an account? "}
        <Link href={mode === "login" ? `/signup${query}` : `/login${query}`} className={strong}>
          {mode === "login" ? "Create account" : "Sign in"}
        </Link>
      </p>
      <p className="text-sm text-muted-foreground">
        By continuing you agree to the{" "}
        <Link href="/terms" className={legal}>
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className={legal}>
          Privacy Policy
        </Link>
        .
      </p>
    </div>
  );
}
