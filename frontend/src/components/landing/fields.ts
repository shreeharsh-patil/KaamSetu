import type { Trade } from "@/components/three/tool-art";

interface Field {
  /** What someone actually says when they need this trade. */
  problem: [string, string];
  label: string;
  cta: string;
  background: string;
  foreground: string;
  /** The nut in the logo, which has to show against the background. */
  nut: string;
}

const MARIGOLD = { background: "#FFB619", foreground: "#0C241D", nut: "#D9265F" };
const ENAMEL = { background: "#0B5240", foreground: "#FFFFFF", nut: "#FFB619" };
const SKY = { background: "#CFE6EE", foreground: "#0C241D", nut: "#D9265F" };
const RANI = { background: "#D9265F", foreground: "#FFFFFF", nut: "#FFB619" };

export const FIELDS: Record<Trade, Field> = {
  plumbing: { problem: ["Tap", "dripping?"], label: "Plumbing", cta: "Get a plumber", ...MARIGOLD },
  electrician: { problem: ["Switch", "sparking?"], label: "Electrician", cta: "Get an electrician", ...ENAMEL },
  carpentry: { problem: ["Door", "sticking?"], label: "Carpentry", cta: "Get a carpenter", ...SKY },
  painting: { problem: ["Wall", "peeling?"], label: "Painting", cta: "Get a painter", ...RANI },
  "ac-repair": { problem: ["AC not", "cooling?"], label: "AC repair", cta: "Get an AC technician", ...ENAMEL },
  "appliance-repair": { problem: ["Washer", "stuck?"], label: "Appliances", cta: "Get a repair technician", ...MARIGOLD },
  welding: { problem: ["Gate", "broken?"], label: "Welding", cta: "Get a welder", ...SKY },
  "home-cleaning": { problem: ["House", "a mess?"], label: "Cleaning", cta: "Get a cleaner", ...ENAMEL },
  "motorbike-repair": { problem: ["Tyre", "flat?"], label: "Bike repair", cta: "Get a mechanic", ...MARIGOLD },
  "general-handyman": { problem: ["Shelf", "loose?"], label: "Handyman", cta: "Get a handyman", ...SKY },
};
