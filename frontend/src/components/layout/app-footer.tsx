import type { CSSProperties } from "react";
import Link from "next/link";
import { MarkPaths } from "@/components/shared/brand-mark";
import { Button } from "@/components/ui/button";

const COLUMNS = [
  {
    title: "Need something done",
    links: [
      ["/customer/jobs/new", "Book a worker"],
      ["/voice-ai", "Book by voice"],
      ["/workers", "Browse workers"],
      ["/prices", "What jobs cost"],
      ["/services", "All services"],
    ],
  },
  {
    title: "Do the work",
    links: [
      ["/signup?role=WORKER", "Join as a worker"],
      ["/worker/offers", "Job offers"],
      ["/worker/earnings", "Your earnings"],
    ],
  },
  {
    title: "KaamSetu",
    links: [
      ["/privacy", "Privacy"],
      ["/terms", "Terms"],
      ["mailto:support@kaamsetu.in", "support@kaamsetu.in"],
    ],
  },
] as const;

export function AppFooter() {
  return (
    <footer className="overflow-hidden bg-enamel-deep text-white">
      <div className="mx-auto max-w-[1560px] px-5 pt-16 sm:px-8 lg:px-12 lg:pt-24">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1.6fr]">
          <div>
            <p className="max-w-[20ch] text-3xl font-semibold leading-tight">Something broken? Tell us what it is.</p>
            <Button asChild variant="accent" size="lg" className="mt-6">
              <Link href="/customer/jobs/new">Book a worker</Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
            {COLUMNS.map((column) => (
              <nav key={column.title} aria-label={column.title}>
                <p className="font-semibold text-marigold">{column.title}</p>
                <ul className="mt-3">
                  {column.links.map(([href, label]) => (
                    <li key={href}>
                      <Link href={href} className="inline-flex min-h-touch items-center underline-offset-4 hover:underline">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
      </div>
      {/* The name is drawn as SVG so it always spans the page exactly. */}
      <svg viewBox="0 0 1000 176" aria-hidden className="mt-14 block w-full fill-marigold lg:mt-20">
        <g transform="translate(-17 -3.500) scale(4.300)" className="text-marigold" style={{ "--logo-nut": "#D9265F" } as CSSProperties}>
          <MarkPaths />
        </g>
        <text x="172" y="172" textLength="820" lengthAdjust="spacingAndGlyphs" className="font-display" fontSize="212">
          aamSetu
        </text>
      </svg>
    </footer>
  );
}
