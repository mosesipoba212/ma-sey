import type { Metadata } from "next";
import { InfoPage } from "@/components/ui/InfoPage";
import { Tbc } from "@/components/ui/Tbc";

export const metadata: Metadata = { title: "Privacy", alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return (
    <InfoPage eyebrow="Legal · TBC" title="Privacy">
      <Tbc>Placeholder. This policy must be written or reviewed before launch (UK GDPR).</Tbc>
      <h2>What this site stores today</h2>
      <p>Your bag is kept in your own browser (local storage) so it survives a refresh. It is not sent to us until you check out.</p>
      <p>Payments are handled by Stripe on its own secure page. We do not see or store card details.</p>
      <p>Fonts are served from this site. No analytics or advertising cookies are set.</p>
      <h2>Still to be written</h2>
      <Tbc>Data controller and contact, what personal data is collected at checkout and why, retention, email sign-up provider, your rights, and how to complain to the ICO.</Tbc>
    </InfoPage>
  );
}
