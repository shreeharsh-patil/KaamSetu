"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, Moon, Sun, X } from "@/components/icons";
import { LanguageSelector } from "@/components/shared/language-selector";
import { Wordmark } from "@/components/shared/brand-mark";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/use-auth";
import { useTheme } from "@/providers/theme-provider";
import { cn } from "@/lib/utils";

/** Dashboards and sign-in screens bring their own chrome. */
const OWN_CHROME = ["/customer", "/worker", "/admin", "/messages", "/notifications", "/login", "/signup", "/verify-otp", "/complete-profile"];

const LINKS = [
  { href: "/services", label: "Services" },
  { href: "/workers", label: "Workers" },
  { href: "/prices", label: "Prices" },
  { href: "/voice-ai", label: "Book by voice" },
];

export function AppHeader() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const { user, isAuthenticated, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const isHome = pathname === "/";

  useEffect(() => {
    // On the home page the bar stays clear until the colour field has gone by.
    const onScroll = () => setScrolled(window.scrollY > (isHome ? window.innerHeight * 0.72 : 8));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (OWN_CHROME.some((root) => pathname === root || pathname.startsWith(`${root}/`))) return null;

  const onField = isHome && !scrolled && !open;
  const dashboard = user?.role === "ADMIN" || user?.role === "SUPPORT" ? "/admin" : user?.role === "WORKER" ? "/worker" : "/customer";
  const dark = resolvedTheme === "dark";

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-[background-color,color] duration-300",
        onField ? "bg-transparent" : "bg-background text-foreground",
        scrolled && !open && "border-b-2 border-foreground/10"
      )}
      style={onField ? ({ color: "var(--field-fg, #0C241D)", "--logo-nut": "var(--field-nut, #D9265F)" } as CSSProperties) : undefined}
    >
      <nav aria-label="Main" className="mx-auto flex h-[72px] max-w-[1560px] items-center gap-2 px-5 sm:px-8 lg:px-12">
        <Link href="/" className="mr-auto flex items-center gap-2.5 rounded-xl">
          <Wordmark />
        </Link>

        <div className="mr-2 hidden items-center lg:flex">
          {LINKS.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2.5 text-[15px] font-semibold underline-offset-[6px] hover:underline hover:decoration-2",
                  active && "underline decoration-marigold decoration-[3px]"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <LanguageSelector className="hidden border-0 bg-transparent text-current sm:inline-flex" />
        <button
          type="button"
          onClick={() => setTheme(dark ? "light" : "dark")}
          aria-label={dark ? "Use light theme" : "Use dark theme"}
          className="hidden h-11 w-11 items-center justify-center rounded-full hover:bg-current/10 sm:inline-flex"
        >
          {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>

        {isAuthenticated ? (
          <Button asChild className={cn("h-11 gap-1 px-5", onField && "bg-ink text-white hover:bg-ink/80")}>
            <Link href={dashboard}>
              Dashboard
            </Link>
          </Button>
        ) : (
          <>
            <Link href="/login" className="hidden rounded-full px-4 py-2.5 text-[15px] font-semibold underline-offset-[6px] hover:underline sm:block">
              Sign in
            </Link>
            <Button asChild className={cn("h-11 gap-1 px-5", onField && "bg-ink text-white hover:bg-ink/80")}>
              <Link href="/customer/jobs/new">
                Book<span className="hidden sm:inline">a worker</span>
              </Link>
            </Button>
          </>
        )}

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="site-menu"
          className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-full lg:hidden"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            className="absolute inset-x-0 top-full flex h-[calc(100dvh-72px)] flex-col overflow-y-auto overscroll-contain bg-background px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8 lg:hidden"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12, transition: { duration: 0.12 } }}
          >
            <div className="flex flex-col pt-4">
              {LINKS.map((link) => (
                <Link key={link.href} href={link.href} className="font-display border-b-2 border-foreground/10 py-4 text-4xl">
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="mt-auto flex flex-wrap items-center gap-3 pt-8">
              {isAuthenticated ? (
                <Button variant="outline" onClick={() => void logout()}>
                  Sign out
                </Button>
              ) : (
                <Button asChild variant="outline">
                  <Link href="/login">Sign in</Link>
                </Button>
              )}
              <LanguageSelector className="h-12" />
              <Button variant="ghost" size="icon" onClick={() => setTheme(dark ? "light" : "dark")} aria-label={dark ? "Use light theme" : "Use dark theme"}>
                {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
