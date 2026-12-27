import type { Metadata } from "next";

import { ContactForm } from "@/components/ContactForm";
import { LegalPage } from "@/components/LegalPage";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact",
  description:
    "Send feedback, bug reports or data requests to the SayThi team.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <LegalPage
      eyebrowKey="legal.contact.eyebrow"
      titleKey="legal.contact.title"
      introKey="legal.contact.intro"
    >
      <ContactForm />
    </LegalPage>
  );
}
