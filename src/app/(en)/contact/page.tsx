import type { Metadata } from "next";

import { ContactForm } from "@/components/ContactForm";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Send feedback, bug reports or data requests to the SayThi team.",
};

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
