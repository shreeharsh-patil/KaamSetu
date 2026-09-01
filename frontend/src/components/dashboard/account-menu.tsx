"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { LogOut, Moon, Sun, User as UserIcon, Wrench, Home } from "@/components/icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/features/auth/use-auth";
import { useTheme } from "@/providers/theme-provider";

const ROW =
  "flex min-h-touch cursor-pointer select-none items-center gap-3 rounded-lg px-3 font-medium outline-none data-[highlighted]:bg-foreground/[0.07]";

export function AccountMenu() {
  const { user, logout } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const router = useRouter();
  if (!user) return null;

  // The API falls back to the phone number when no name is set.
  const given = user.fullName?.trim();
  const name = given && !given.startsWith("+") ? given : null;
  const dark = resolvedTheme === "dark";
  const staff = user.role === "ADMIN" || user.role === "SUPPORT";

  return (
    <Menu.Root>
      <Menu.Trigger aria-label="Account menu" className="rounded-full">
        <Avatar className="h-10 w-10">
          <AvatarImage src={user.profilePhotoUrl ?? undefined} alt="" />
          <AvatarFallback className="bg-marigold text-sm font-bold text-ink">
            {name ? name.slice(0, 1).toUpperCase() : <UserIcon className="h-5 w-5" />}
          </AvatarFallback>
        </Avatar>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          align="end"
          sideOffset={8}
          className="z-50 w-64 rounded-2xl bg-popover p-2 text-popover-foreground shadow-float data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
        >
          <div className="px-3 pb-3 pt-2">
            <p className="truncate text-lg font-bold">{name ?? "Your account"}</p>
            <p className="text-sm tabular-nums text-muted-foreground">{user.phoneNumber}</p>
          </div>
          {!staff && (
            <Menu.Item asChild>
              <Link href={user.role === "WORKER" ? "/worker/profile" : "/customer/profile"} className={ROW}>
                <UserIcon className="h-5 w-5" /> Profile
              </Link>
            </Menu.Item>
          )}
          {user.role === "CUSTOMER" && (
            <Menu.Item asChild>
              <Link href="/worker/onboarding" className={ROW}>
                <Wrench className="h-5 w-5" /> Start taking jobs
              </Link>
            </Menu.Item>
          )}
          <Menu.Item asChild>
            <Link href="/" className={ROW}>
              <Home className="h-5 w-5" /> KaamSetu home page
            </Link>
          </Menu.Item>
          <Menu.Item
            className={ROW}
            onSelect={(e) => {
              e.preventDefault();
              setTheme(dark ? "light" : "dark");
            }}
          >
            {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            {dark ? "Light theme" : "Dark theme"}
          </Menu.Item>
          <Menu.Separator className="mx-3 my-1 h-px bg-border" />
          <Menu.Item
            className={ROW}
            onSelect={async () => {
              await logout();
              router.push("/login");
            }}
          >
            <LogOut className="h-5 w-5" /> Sign out
          </Menu.Item>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
