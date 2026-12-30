import type { Metadata } from "next";

import { LegalPage } from "@/components/LegalPage";
import { CONTACT_EMAIL } from "@/lib/legal";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About",
  description:
    "What SayThi is, how it works, and how to contact the team.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <LegalPage
      eyebrowKey="legal.about.title"
      titleKey="legal.about.heading"
      introKey="legal.about.intro"
      summaryKey="legal.about.summary"
      summaryVars={{ email: CONTACT_EMAIL }}
    >
      <section>
        <h2>What SayThi does</h2>
        <p>
          You answer speaking questions by voice or by typing. You get an
          estimated band on four IELTS-style criteria, answer-by-answer notes,
          and three practice drills based on what you need most. The core mock
          test is free and you do not need an account. Typing mode scores your
          writing, not your speech: pronunciation is not assessed from typed
          answers and fluency is capped at 6.5.
        </p>
      </section>

      <section>
        <h2>How we work</h2>
        <ul>
          <li>
            <strong>Honest scores.</strong> Scores are practice estimates, not
            official results. We say this on every report.
          </li>
          <li>
            <strong>Voice privacy first.</strong> Audio is not stored unless you
            opt in to teacher review. Typing uses no audio. Our server does not
            keep your recording after transcription. A temporary copy stays in
            your browser for playback. Deepgram transcription uses data opt-out.
          </li>
          <li>
            <strong>Original practice questions.</strong> Our built-in
            questions are written for SayThi and are not copied from
            published test papers.
          </li>
          <li>
            <strong>Independent.</strong> SayThi is not affiliated with the
            British Council, IDP Education, or Cambridge University Press &amp;
            Assessment.
          </li>
        </ul>
      </section>

      <section>
        <h2>Contact</h2>
        <p>
          Send feedback, bug reports or data requests to{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. We read every
          message.
        </p>
      </section>
    </LegalPage>
  );
}
