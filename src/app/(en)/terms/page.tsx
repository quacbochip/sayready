import type { Metadata } from "next";

import { LegalPage } from "@/components/LegalPage";
import { CONTACT_EMAIL, LEGAL_UPDATED } from "@/lib/legal";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Use",
  description: "The rules for using SayThi speaking practice tests.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalPage
      eyebrowKey="legal.eyebrow"
      titleKey="legal.terms.title"
      introKey="legal.terms.intro"
      summaryKey="legal.terms.summary"
      updated={LEGAL_UPDATED}
    >
      <section>
        <h2>Using SayThi</h2>
        <p>
          By using SayThi, you agree to these terms and our Privacy Policy. If
          you do not agree, do not use the app. You must be 18 years old or
          older to use SayThi.
        </p>
      </section>

      <section>
        <h2>What the service is</h2>
        <p>
          SayThi is an independent practice tool for English speaking tests.
          It is not affiliated with or endorsed by the British Council, IDP
          Education, or Cambridge University Press &amp; Assessment. IELTS is a
          registered trademark of its owners and is used only to describe the
          exam this app helps you prepare for.
        </p>
        <p>
          Scores, bands and feedback are practice estimates from software, not
          official results and not a human examiner&apos;s review. Do not rely on
          them for visa, study, work or other official purposes.
        </p>
      </section>

      <section>
        <h2>Acceptable use</h2>
        <ul>
          <li>
            Do not record other people&apos;s voices or share their private
            information.
          </li>
          <li>
            Do not use the app for illegal, harmful or abusive content.
          </li>
          <li>
            Do not use bots, scripts or automated tools to send requests, or
            try to bypass daily limits or security controls.
          </li>
          <li>
            Do not copy, resell or redistribute the app or its question bank
            without permission.
          </li>
        </ul>
      </section>

      <section>
        <h2>Your answers</h2>
        <p>
          You keep your answers and transcripts. You give us permission to
          process them only to provide transcription, scoring and feedback as
          described in the Privacy Policy.
        </p>
      </section>

      <section>
        <h2>Availability and changes</h2>
        <p>
          We run SayThi as a free service and may change, pause or stop any
          part of it at any time. We try to keep the app available but do not
          promise that it will always work or be free of errors. Daily limits
          apply to keep the service fair for everyone.
        </p>
      </section>

      <section>
        <h2>Disclaimers and liability</h2>
        <p>
          The service is provided &ldquo;as is&rdquo; without warranties of any
          kind. To the extent the law allows, we are not liable for indirect or
          consequential losses, lost data, or decisions you make based on
          practice scores.
        </p>
      </section>

      <section>
        <h2>Intellectual property</h2>
        <p>
          The SayThi name, design, text and practice questions belong to the
          SayThi project or its licensors. Test names and trademarks belong
          to their owners.
        </p>
      </section>

      <section>
        <h2>Governing law</h2>
        <p>
          These terms are governed by the laws of Vietnam. If any part of these
          terms is not enforceable, the rest stays in effect.
        </p>
      </section>

      <section>
        <h2>Contact</h2>
        <p>
          Questions about these terms? Email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </section>
    </LegalPage>
  );
}
