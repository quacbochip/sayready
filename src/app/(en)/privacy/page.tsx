import type { Metadata } from "next";

import { DeleteDataCard } from "@/components/DeleteDataCard";
import { LegalPage } from "@/components/LegalPage";
import { CONTACT_EMAIL, LEGAL_UPDATED } from "@/lib/legal";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "How SayThi handles voice recordings, transcripts, scores and limited technical data.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrowKey="legal.eyebrow"
      titleKey="legal.privacy.title"
      introKey="legal.privacy.intro"
      summaryKey="legal.privacy.summary"
      updated={LEGAL_UPDATED}
    >
      <section>
        <h2>Who we are</h2>
        <p>
          SayThi is an independent speaking practice tool. For privacy
          questions or data requests, contact{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </section>

      <section>
        <h2>What we collect</h2>
        <ul>
          <li>
            <strong>Your answers.</strong> If you speak, we process your
            recording and its transcript. If you type, we process the typed
            text. We also record answer time and simple delivery signals such
            as word count and pace.
          </li>
          <li>
            <strong>Saved tests for review.</strong> When a test is scored, we
            save the test questions, your text answers, delivery signals and
            the report in our Supabase Postgres database. This helps us check
            scoring quality. Your browser also sends a random ID so the
            history page can show your own scores from this browser. We do not
            save your voice recording or audio, except when you choose the
            optional real teacher review below.
          </li>
          <li>
            <strong>Real teacher review (optional).</strong> If you tick the
            teacher option before a test, we upload each saved spoken answer to
            private storage (Backblaze B2) for up to 30 days. If you request a
            teacher score on your report page, we also save your email address,
            the recordings, transcripts, your test report and the teacher&apos;s
            band scores and feedback in our Supabase Postgres database. We
            email the result to that address. Recordings are deleted 30 days
            after the request. The request record (email, text, scores) stays
            until we delete it, and you can email us to ask for deletion.
          </li>
          <li>
            <strong>Your report in your browser.</strong> Scores, feedback,
            transcripts and tips are also saved in your browser storage on this
            device so you can review your progress without a login.
          </li>
          <li>
            <strong>Limited technical data.</strong> To stop abuse, we keep a
            daily request counter linked to a one-way hash of your IP address,
            not the raw IP address. Test question content and these counters
            are stored in a Supabase Postgres database. Our hosting provider
            (Render) keeps basic request logs such as IP address, time and
            browser type for a short period.
          </li>
          <li>
            <strong>No account needed.</strong> We do not ask for your name,
            phone number or payment details. If you choose to sign in, Clerk
            handles the sign-in and shares your email address and name with
            us. Sign-in is optional.
          </li>
          <li>
            <strong>Analytics and error reports.</strong> When enabled, we use
            PostHog to count page views and test events (landing, mock started,
            quick practice started, microphone granted or blocked, question
            answered, test quit, mock completed, report viewed, report shared,
            report printed, retake clicked, report emailed, teacher review
            requested, sign-in clicked, guide opened, guide test-link clicked).
            We do not send your transcripts, question text or answers to
            PostHog. When enabled, Sentry receives error reports with a test
            session ID, a short area label and technical details such as
            browser type and the page address. Client error logs never include
            audio, transcripts or answer text. Both stay off when not
            configured.
          </li>
          <li>
            <strong>Report email.</strong> If you ask us to email your report,
            we use Resend to send it to the address you enter. We do not keep
            that address for other uses.
          </li>
        </ul>
      </section>

      <section>
        <h2>Voice and microphone</h2>
        <p>
          <strong>Audio is not stored unless you opt in to teacher review.</strong>{" "}
          When you speak, our server keeps the recording in memory only long
          enough to make the transcript, then deletes it right away. It is
          never written to disk, unless you opt in to the optional real teacher
          review before the test. Teacher
          recordings are deleted automatically after 30 days. You can delete
          saved browser data and server data for this browser at any time with
          the button in <a href="#delete-my-data">Your choices and deletion</a>.
        </p>
        <ul>
          <li>
            <strong>Typing mode collects no audio.</strong> If you type your
            answers, your microphone is not used.
          </li>
          <li>
            <strong>Temporary playback copy stays in your browser.</strong> After
            transcription, a temporary copy of your recording stays in browser
            memory so you can play it back and check the transcript. It is
            deleted when you save the answer, re-record, move to the next
            question, quit the test or leave the page.
          </li>
          <li>
            <strong>Teacher review recordings (optional only).</strong> When you
            tick the real teacher option, each saved spoken answer is sent to
            our server and stored in a private Backblaze B2 bucket. The bucket
            is not public; only our admin area can make short-lived playback
            links. We delete each recording automatically after 30 days. If you
            do not tick the option, recordings are not stored.
          </li>
          <li>
            <strong>Browser speech recognition.</strong> While you speak, live
            captions use your browser&apos;s speech service. In Chrome, Edge
            and Safari that service can send audio to the browser maker&apos;s
            servers. In supported Chrome versions we first try on-device
            recognition. The browser maker processes that audio under its own
            privacy policy.
          </li>
          <li>
            <strong>Server transcription and Deepgram.</strong> When a
            recording is long enough, we send it to our server for the final
            transcript. If Deepgram is configured, our server forwards the
            recording to Deepgram and sends the data opt-out setting
            (<code>mip_opt_out=true</code>) on every request, so Deepgram does
            not use your audio to train its models. Our server handles the
            recording in memory only. It does not write the recording to disk,
            does not save it in our database and does not keep it after the
            transcription request finishes. The only exception is the optional
            teacher review copy you choose before the test. If
            server transcription fails or is not configured, we use the
            browser speech result. We do not send your recording to the
            scoring provider. When the real teacher option is on, we also send
            your recordings and transcripts to the teacher who scores your
            test.
          </li>
        </ul>
      </section>

      <section>
        <h2>Bot protection</h2>
        <p>
          When enabled, we use Cloudflare Turnstile to check that requests come
          from a person and not an automated script. Turnstile may collect
          browser and network signals, such as your IP address and browser
          type, to make that check. It runs when you submit a test, send a
          recording for transcription, use the contact form or email a report.
        </p>
      </section>

      <section>
        <h2>Scoring</h2>
        <p>
          When AI scoring is on, your transcripts and delivery signals are sent
          to our AI scoring providers: Groq, Google Gemini, or Baseten as a
          fallback. When AI scoring is off, a practice estimator on our own
          server scores your answers and no third-party scoring provider is
          used. We do not send your audio to the scoring provider.
        </p>
      </section>

      <section>
        <h2>How long we keep data</h2>
        <ul>
          <li>
            Recordings: our server does not write them to disk and does not
            keep them after the transcription request finishes, unless you
            tick the real teacher option. Your browser copy for playback is
            deleted when you save the answer, re-record, go to the next
            question, quit the test or leave the page.
          </li>
          <li>
            Teacher review recordings: kept in private storage for up to 30
            days after the request, then deleted automatically. The teacher
            request record (email, transcripts, report, teacher score) stays in
            our database until we delete it. Email us to ask for deletion.
          </li>
          <li>
            Reports and transcripts in your browser: kept until you clear site
            data in your browser settings.
          </li>
          <li>
            Saved tests for review (questions, text answers and report, no
            audio): kept in our database until we delete them. Email us to ask
            for deletion.
          </li>
          <li>Rate-limit counters: kept for up to 2 days.</li>
          <li>
            Server request logs: kept by our hosting provider for a short
            period under its policy.
          </li>
        </ul>
      </section>

      <section>
        <h2>Sharing and selling</h2>
        <p>
          We do not sell your personal data. We share data only with the
          service providers named above (hosting on Render, database on
          Supabase, speech recognition on Deepgram, AI scoring on Groq, Google
          Gemini and Baseten, sign-in on Clerk, analytics on PostHog, error monitoring on
          Sentry, email delivery on Resend, private storage on Backblaze B2 and
          bot protection on Cloudflare Turnstile, when each is enabled) to run
          the app, and to the teacher who scores a test you send for review, or
          when the law requires it.
        </p>
      </section>

      <section>
        <h2>Children</h2>
        <p>
          SayThi is for people aged 18 or older. It is not directed to
          children. Do not use it if you are under 18.
        </p>
      </section>

      <section id="delete-my-data" className="scroll-mt-24">
        <h2>Your choices and deletion</h2>
        <ul>
          <li>
            <strong>Delete saved data for this browser.</strong> Use the button
            below to delete the saved tests (questions, text answers and
            report) and any teacher review requests and recordings linked to
            this browser. It also clears reports kept in this browser.
          </li>
          <li>
            Clear your report and transcripts in this browser: open your
            browser settings and delete site data for SayThi.
          </li>
          <li>
            Use typing mode on any question if you do not want to record your
            voice.
          </li>
          <li>
            Do not tick the real teacher option if you do not want your voice
            stored. If you already sent a teacher request, email us to ask for
            deletion of the recordings and request record.
          </li>
          <li>
            For other requests, email{" "}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </li>
        </ul>
        <div className="mt-5">
          <DeleteDataCard />
        </div>
      </section>

      <section>
        <h2>Changes</h2>
        <p>
          We may update this policy when the app changes. The date at the top
          shows the latest version.
        </p>
      </section>
    </LegalPage>
  );
}
