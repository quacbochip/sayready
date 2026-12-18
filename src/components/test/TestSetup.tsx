"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Lightbulb,
  Mic,
} from "lucide-react";

import { Logo } from "@/components/Logo";
import { TEST_MODES, type TestMode } from "@/lib/questions";
import { quickQuestionsForTest, type PublicTest } from "@/lib/tests/schema";

import { SETUP_POINTS } from "./constants";
import { PRIMARY, SECONDARY } from "./styles";

export interface TestSetupProps {
  mode: TestMode;
  tests: PublicTest[];
  selectedTestId: string;
  loading: boolean;
  error: string | null;
  onSelectMode: (mode: TestMode) => void;
  onSelectTest: (id: string) => void;
  onRetry: () => void;
  onStart: (mode: TestMode) => void;
}

/** Setup screen where the candidate picks a test and format before starting. */
export function TestSetup({
  mode,
  tests,
  selectedTestId,
  loading,
  error,
  onSelectMode,
  onSelectTest,
  onRetry,
  onStart,
}: TestSetupProps) {
  const selectedTest =
    tests.find((test) => test.id === selectedTestId) ?? tests[0] ?? null;
  const fullCount = selectedTest?.questions.length ?? 0;
  const quickCount = selectedTest
    ? quickQuestionsForTest(selectedTest.questions).length
    : 0;
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [voiceConsent, setVoiceConsent] = useState(false);
  const canStart =
    !loading && !error && Boolean(selectedTest) && ageConfirmed && voiceConsent;

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-line/70">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 sm:px-8">
          <Logo />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium text-muted transition-colors hover:bg-cream hover:text-ink"
          >
            <ArrowLeft size={15} aria-hidden />
            Back to home
          </Link>
        </div>
      </header>

      <main className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 top-0 h-96 w-96 rounded-full bg-accent-soft/70 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-32 top-72 h-80 w-80 rounded-full bg-sage/60 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14">
          <div className="max-w-2xl animate-fade-up">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
              Speaking mock test
            </p>
            <h1 className="mt-4 font-display text-[2.7rem] font-semibold leading-[1.02] tracking-[-0.03em] text-ink sm:text-6xl">
              Let&apos;s get you{" "}
              <span className="italic text-accent">speaking.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              Pick a test and a format, then work through it at your own pace.
              Find a quiet spot and check your microphone first.
            </p>
          </div>

          <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="animate-fade-up [animation-delay:80ms]">
              <div className="rounded-[1.6rem] bg-cream/80 p-5 ring-1 ring-line sm:p-6">
                <label
                  htmlFor="test-select"
                  className="flex items-center gap-2 text-sm font-semibold text-ink"
                >
                  <Lightbulb size={16} className="text-accent" aria-hidden />
                  Choose a test
                </label>
                {loading ? (
                  <p className="mt-3 text-sm text-muted">
                    Loading tests…
                  </p>
                ) : error ? (
                  <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <p className="text-sm leading-relaxed text-accent">
                      {error}
                    </p>
                    <button
                      type="button"
                      onClick={onRetry}
                      className={`${SECONDARY} px-4 py-2 text-xs`}
                    >
                      Try again
                    </button>
                  </div>
                ) : tests.length === 0 ? (
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    No tests are open right now. Please check again later.
                  </p>
                ) : (
                  <>
                    <select
                      id="test-select"
                      value={selectedTest?.id ?? ""}
                      onChange={(event) => onSelectTest(event.target.value)}
                      className="mt-3 w-full rounded-2xl border-0 bg-white/80 px-4 py-3 text-[15px] font-medium text-ink ring-1 ring-line focus:ring-2 focus:ring-ink focus:outline-none"
                    >
                      {tests.map((test) => (
                        <option key={test.id} value={test.id}>
                          {test.title} ({test.questions.length} questions)
                        </option>
                      ))}
                    </select>
                    {selectedTest ? (
                      <div className="mt-3">
                        <p className="text-sm leading-relaxed text-muted">
                          {selectedTest.summary ||
                            "A speaking mock test in three parts."}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-paper px-3 py-1 text-[11px] font-semibold text-ink/70 ring-1 ring-line">
                            {selectedTest.questions.length} questions
                          </span>
                          <span className="rounded-full bg-paper px-3 py-1 text-[11px] font-semibold text-ink/70 ring-1 ring-line">
                            {tests.length} tests available
                          </span>
                        </div>
                      </div>
                    ) : null}
                  </>
                )}
              </div>

              <div
                role="radiogroup"
                aria-label="Test format"
                className="mt-5 grid gap-4 sm:grid-cols-2"
              >
                {(Object.keys(TEST_MODES) as TestMode[]).map((key) => {
                  const option = TEST_MODES[key];
                  const selected = mode === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => onSelectMode(key)}
                      className={`group flex h-full flex-col rounded-[1.75rem] p-6 text-left transition-all ${
                        selected
                          ? "bg-cream shadow-[0_18px_40px_-30px_rgba(20,38,31,0.45)] ring-2 ring-ink"
                          : "bg-white/45 ring-1 ring-line hover:bg-cream/80"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span
                          className={`grid h-11 w-11 place-items-center rounded-2xl ${
                            key === "full"
                              ? "bg-accent-soft text-accent"
                              : "bg-sage text-ink"
                          }`}
                        >
                          {key === "full" ? (
                            <Mic size={19} aria-hidden />
                          ) : (
                            <Clock size={19} aria-hidden />
                          )}
                        </span>
                        <span
                          className={`grid h-6 w-6 place-items-center rounded-full ring-1 transition-colors ${
                            selected
                              ? "bg-ink text-paper ring-ink"
                              : "text-transparent ring-line group-hover:ring-ink/30"
                          }`}
                        >
                          <Check size={13} strokeWidth={3} aria-hidden />
                        </span>
                      </div>
                      <h2 className="mt-5 font-display text-[1.65rem] font-semibold leading-tight tracking-[-0.02em] text-ink">
                        {option.name}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-muted">
                        {option.summary}
                      </p>
                      <div className="mt-5 flex flex-wrap items-center gap-2 pt-1">
                        <span className="rounded-full bg-paper px-3 py-1 text-[11px] font-semibold text-ink/70 ring-1 ring-line">
                          {option.minutes}
                        </span>
                        <span className="rounded-full bg-paper px-3 py-1 text-[11px] font-semibold text-ink/70 ring-1 ring-line">
                          {key === "full" ? fullCount : quickCount} questions
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 rounded-[1.6rem] bg-cream/80 p-5 ring-1 ring-line sm:p-6">
                <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Lightbulb size={16} className="text-accent" aria-hidden />
                  Before you start
                </div>
                <ul className="mt-3 grid gap-2.5 text-sm leading-relaxed text-muted sm:grid-cols-2 sm:gap-x-5 sm:gap-y-3">
                  <li>Find a quiet room with a stable internet connection.</li>
                  <li>Allow microphone access when your browser asks.</li>
                  <li>
                    The examiner reads each question aloud. Questions stay
                    hidden until you press{" "}
                    <span className="font-medium text-ink/80">Show question</span>.
                  </li>
                  <li>
                    No mic? Choose{" "}
                    <span className="font-medium text-ink/80">Type instead</span>{" "}
                    on any question.
                  </li>
                </ul>
              </div>

              <div className="mt-5 rounded-[1.6rem] bg-cream/80 p-5 ring-1 ring-line sm:p-6">
                <p className="text-sm font-semibold text-ink">
                  Before you press start
                </p>
                <label className="mt-3 flex items-start gap-3 text-sm leading-relaxed text-ink/80">
                  <input
                    type="checkbox"
                    checked={ageConfirmed}
                    onChange={(event) => setAgeConfirmed(event.target.checked)}
                    className="mt-1 h-4 w-4 shrink-0 accent-ink"
                  />
                  <span>I am 18 years old or older.</span>
                </label>
                <label className="mt-3 flex items-start gap-3 text-sm leading-relaxed text-ink/80">
                  <input
                    type="checkbox"
                    checked={voiceConsent}
                    onChange={(event) => setVoiceConsent(event.target.checked)}
                    className="mt-1 h-4 w-4 shrink-0 accent-ink"
                  />
                  <span>
                    I agree that my recorded voice is sent for transcription
                    and my answers are used for scoring, as described in the{" "}
                    <Link
                      href="/privacy"
                      className="font-semibold text-accent underline-offset-2 hover:underline"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>
              </div>

              <button
                type="button"
                onClick={() => onStart(mode)}
                disabled={!canStart}
                className={`${PRIMARY} mt-6 w-full py-4 text-base sm:w-auto sm:min-w-[270px]`}
              >
                Start {mode === "full" ? "full mock test" : "quick practice"}
                <ArrowRight size={17} aria-hidden />
              </button>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                No sign-up. Your report is saved only in this browser.
              </p>
            </div>

            <aside className="relative animate-fade-up overflow-hidden rounded-[2rem] bg-ink p-6 text-paper [animation-delay:140ms] sm:p-8">
              <div aria-hidden className="bg-grain pointer-events-none absolute inset-0 opacity-20" />
              <div
                aria-hidden
                className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-lime/10 blur-2xl"
              />
              <div className="relative">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-lime">
                  What you get
                </p>
                <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-[-0.02em]">
                  A report you can act on.
                </h2>
                <ul className="mt-6 space-y-4">
                  {SETUP_POINTS.map((point) => {
                    const Icon = point.icon;
                    return (
                      <li key={point.title} className="flex items-start gap-3">
                        <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white/[0.07] text-lime ring-1 ring-white/10">
                          <Icon size={15} aria-hidden />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-paper">
                            {point.title}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-paper/60">
                            {point.text}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-7 rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
                  <p className="text-xs leading-relaxed text-paper/65">
                    <span className="font-semibold text-paper">Privacy:</span>{" "}
                    Typing records no audio. Live captions use your browser&apos;s
                    speech service. Our server sends recordings to Deepgram for
                    transcription when it is configured, and does not keep them
                    after transcription. A temporary copy stays in your browser
                    for playback until you save the answer, re-record or leave
                    the question. Reports stay in this browser.{" "}
                    <Link
                      href="/privacy"
                      className="font-semibold text-paper underline-offset-2 hover:underline"
                    >
                      Privacy Policy
                    </Link>
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}
