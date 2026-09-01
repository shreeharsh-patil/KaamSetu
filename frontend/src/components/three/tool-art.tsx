import Image from "next/image";
import { cn } from "@/lib/utils";

export const TRADES = [
  "plumbing",
  "electrician",
  "carpentry",
  "painting",
  "ac-repair",
  "appliance-repair",
  "welding",
  "home-cleaning",
  "motorbike-repair",
  "general-handyman",
] as const;

export type Trade = (typeof TRADES)[number];

const KEYWORDS: Array<[RegExp, Trade]> = [
  [/plumb|tap|pipe|leak|drain|toilet|sink/i, "plumbing"],
  [/electri|wir|switch|mcb|fan\b|light/i, "electrician"],
  [/carpen|wood|furniture|door/i, "carpentry"],
  [/paint|wall/i, "painting"],
  [/\bac\b|ac-repair|air.?con|cooling/i, "ac-repair"],
  [/applian|fridge|refriger|washing|tv/i, "appliance-repair"],
  [/weld|metal|grill/i, "welding"],
  [/clean/i, "home-cleaning"],
  [/motor|bike|scooter/i, "motorbike-repair"],
];

/** Resolves any category slug or name from the API to one of our tools. */
export function tradeFor(slugOrName?: string | null): Trade {
  if (!slugOrName) return "general-handyman";
  const exact = TRADES.find((t) => t === slugOrName.toLowerCase());
  return exact ?? KEYWORDS.find(([re]) => re.test(slugOrName))?.[1] ?? "general-handyman";
}

/**
 * Still render of a trade's 3D tool, on a transparent ground.
 * Size it with a class; it is square. Give it room: 56px and up.
 */
export function ToolArt({
  trade,
  className,
  priority,
  sizes = "160px",
}: {
  trade: string | null | undefined;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <Image
      src={`/tools/${tradeFor(trade)}.webp`}
      alt=""
      width={640}
      height={640}
      sizes={sizes}
      priority={priority}
      draggable={false}
      className={cn("pointer-events-none aspect-square h-16 w-16 select-none object-contain", className)}
    />
  );
}
