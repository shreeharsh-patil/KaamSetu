"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { LogOut, ShieldCheck } from "@/components/icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Panel, SectionHead } from "@/components/ui/panel";
import { useAuth } from "@/features/auth/use-auth";
import { customerApi, CUSTOMER_PROFILE_KEY } from "@/features/customer/api";
import { SideRail } from "@/features/customer/components/home/side-rail";
import { fullDate } from "@/features/jobs/format";

const LANGUAGES: Record<string, string> = {
  en: "English",
  hi: "हिंदी",
  mr: "मराठी",
  kn: "ಕನ್ನಡ",
  ta: "தமிழ்",
  te: "తెలుగు",
  bn: "বাংলা",
  gu: "ગુજરાતી",
};

export default function CustomerProfilePage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const profile = useQuery({ queryKey: CUSTOMER_PROFILE_KEY, queryFn: customerApi.me });

  if (!user) return null;

  // The sign-in record falls back to the phone number when it has no name.
  const realName = [user.fullName, profile.data?.displayName]
    .map((value) => value?.trim())
    .find((value) => value && !value.startsWith("+") && value !== "Customer");
  const name = realName || "Add your name";
  const language = user.preferredLanguage?.toLowerCase() ?? "en";
  const details = [
    ["Phone", user.phoneNumber],
    ["Email", user.email || "Not added"],
    ["Language", LANGUAGES[language.split("-")[0]!] ?? user.preferredLanguage],
    ...(user.createdAt ? [["Joined", fullDate(user.createdAt)]] : []),
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Panel tone="enamel">
        <div className="flex items-center gap-4">
          <Avatar className="h-20 w-20">
            <AvatarImage src={user.profilePhotoUrl ?? undefined} alt="" />
            <AvatarFallback className="bg-marigold text-3xl text-ink">
              {(realName || "K").slice(0, 1).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h1 className="font-display break-words text-3xl sm:text-4xl">{name}</h1>
            <p className="mt-1 tabular-nums text-white/80">{user.phoneNumber}</p>
            {user.phoneVerified && (
              <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-marigold">
                <ShieldCheck className="h-4 w-4" />
                Phone number verified
              </p>
            )}
          </div>
        </div>
        <Button asChild variant="accent" className="mt-5 w-full sm:w-auto">
          <Link href="/complete-profile?edit=1">Edit profile</Link>
        </Button>
      </Panel>

      {user.status !== "ACTIVE" && (
        <p role="status" className="rounded-2xl border-2 border-destructive p-4 font-semibold">
          Your account is {user.status.toLowerCase().replace(/_/g, " ")}. Some actions may not work.
        </p>
      )}

      <SideRail />

      <section aria-labelledby="account">
        <SectionHead id="account" title="Account" />
        <dl>
          {details.map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-4 border-b border-border py-3 last:border-b-0">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="min-w-0 break-words text-right font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Button
        variant="outline"
        className="w-full text-destructive"
        onClick={async () => {
          await logout();
          router.push("/");
        }}
      >
        <LogOut className="h-5 w-5" />
        Sign out
      </Button>
    </div>
  );
}
