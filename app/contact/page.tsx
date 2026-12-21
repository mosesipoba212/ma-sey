import type { Metadata } from "next";
import { InfoPage } from "@/components/ui/InfoPage";
import { Tbc } from "@/components/ui/Tbc";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Contact", description: "Contact MA SEY, London.", alternates: { canonical: "/contact" } };

export default function Contact() {
  return (
    <InfoPage eyebrow="MA SEY · London" title="Contact">
      <dl className="space-y-10">
        <div>
          <dt className="caps mb-2 text-mute">Email</dt>
          <dd className="text-lead"><a href={`mailto:${SITE.email}`} className="link-line">{SITE.email}</a></dd>
          <dd className="mt-2 text-small text-mute">For orders, sizing, press and stockists.</dd>
        </div>
        <div>
          <dt className="caps mb-2 text-mute">Instagram</dt>
          <dd className="space-y-1">
            <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="link-line block w-max">@ma__sey<span className="sr-only"> (opens in a new tab)</span></a>
            <a href={SITE.designerInstagram} target="_blank" rel="noopener noreferrer" className="link-line block w-max">The designer<span className="sr-only"> (opens in a new tab)</span></a>
          </dd>
        </div>
        <div>
          <dt className="caps mb-2 text-mute">Studio</dt>
          <dd><Tbc>Studio address or appointment details, if any.</Tbc></dd>
        </div>
        <div>
          <dt className="caps mb-2 text-mute">Response time</dt>
          <dd><Tbc>Typical reply time.</Tbc></dd>
        </div>
      </dl>
    </InfoPage>
  );
}
