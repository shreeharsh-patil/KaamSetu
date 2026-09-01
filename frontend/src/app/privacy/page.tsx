import type { Metadata } from "next";
import { LegalDocument, type LegalSection } from "./legal-document";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for KaamSetu marketplace.",
};

const SECTIONS: LegalSection[] = [
  {
    id: "information",
    title: "Information We Collect",
    body: "We collect information you provide directly, including your name, mobile phone number, email address, service location, and work preferences. We use this information solely to connect you with local service professionals or customers.",
  },
  {
    id: "phone",
    title: "Phone Number & OTP Verification",
    body: "Your phone number is used for account authentication and transactional SMS/WhatsApp notifications related to your service requests. We do not sell your personal data to third-party advertisers.",
  },
  {
    id: "location",
    title: "Location Data",
    body: "With your permission, we process approximate geolocation to match service requests with nearby workers within a reasonable radius, reducing travel time and enabling fast response.",
  },
  {
    id: "security",
    title: "Data Security",
    body: "We implement industry-standard encryption, secure HTTP-only cookies, and role-based access controls to safeguard your account and transaction details.",
  },
];

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="Privacy Policy"
      updated="September 2026"
      sections={SECTIONS}
      other={{ href: "/terms", label: "Read the Terms of Service" }}
    />
  );
}
