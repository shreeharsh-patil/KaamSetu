import type { Metadata } from "next";
import { LegalDocument, type LegalSection } from "../privacy/legal-document";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of Service for using KaamSetu marketplace.",
};

const SECTIONS: LegalSection[] = [
  {
    id: "platform",
    title: "Marketplace Platform",
    body: "KaamSetu operates a hyperlocal service marketplace connecting independent service professionals (“Workers”) with individuals seeking domestic and technical services (“Customers”). KaamSetu provides the technology platform, matching algorithms, and payment facilitation.",
  },
  {
    id: "accounts",
    title: "User Accounts & Verification",
    body: "Users must provide authentic and accurate phone numbers and personal details. Workers undergo identity, trade verification, and background checks prior to taking on marketplace assignments. Accounts are verified using one-time verification codes.",
  },
  {
    id: "payments",
    title: "Fair Pricing & Payments",
    body: "Service quotes and rates are established transparently before work commences. Payment escrow and completion verification are enforced through start and completion verification codes.",
  },
  {
    id: "conduct",
    title: "Safety & Conduct",
    body: "Both customers and service workers agree to treat each other with dignity and respect. Harassment, abuse, or refusal to abide by platform safety standards will result in immediate termination of account access.",
  },
];

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms of Service"
      updated="September 2026"
      sections={SECTIONS}
      other={{ href: "/privacy", label: "Read the Privacy Policy" }}
    />
  );
}
