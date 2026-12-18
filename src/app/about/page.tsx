import type { Metadata } from "next";

import { LegalPage } from "@/components/LegalPage";
import { CONTACT_EMAIL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "About",
  description:
    "What SayReady is, how it works, and how to contact the team.",
};

export default function AboutPage() {
  return (
    <LegalPage
      eyebrow="About"
      title="Practice that tells you what to fix next."
      intro="SayReady is an independent project for English speaking practice. It gives you a realistic three-part mock test and clear feedback in a few minutes."
    >
      <section>
        <h2>What SayReady does</h2>
        <p>
          You answer speaking questions by voice or by typing. You get an
          estimated band on four IELTS-style criteria, answer-by-answer notes,
          and three practice drills based on what you need most. The core mock
          test is free and you do not need an account.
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
            <strong>Voice privacy first.</strong> Typing uses no audio. Our
            server does not keep your recording after transcription. A
            temporary copy stays in your browser for playback. Deepgram
            transcription uses data opt-out.
          </li>
          <li>
            <strong>Original practice questions.</strong> Our built-in
            questions are written for SayReady and are not copied from
            published test papers.
          </li>
          <li>
            <strong>Independent.</strong> SayReady is not affiliated with the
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
