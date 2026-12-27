"use client";

import { useState, type KeyboardEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  Check,
  Clock,
  Lightbulb,
  Mic,
} from "lucide-react";

import { LanguageToggle } from "@/components/LanguageToggle";
import { Logo } from "@/components/Logo";
import { useI18n } from "@/lib/i18n/provider";
import { TEST_MODES, type TestMode } from "@/lib/questions";
import {
  TEST_SUBJECTS,
  normalizeSubject,
  quickQuestionsForTest,
  testDifficulty,
  type PublicTest,
} from "@/lib/tests/schema";

import { SETUP_POINTS } from "./constants";
import { PRIMARY, SECONDARY } from "./styles";

/** Short description of an unfinished test, shown on the setup screen. */
export interface ResumeSummary {
  title: string;
  answered: number;
  total: number;
  questionNumber: number;
}

export interface TestSetupProps {
  mode: TestMode;
  tests: PublicTest[];
  selectedTestId: string;
  loading: boolean;
  error: string | null;
  handsFree: boolean;
  teacherReview: boolean;
  resume: ResumeSummary | null;
  onSelectMode: (mode: TestMode) => void;
  onSelectTest: (id: string) => void;
  onSelectHandsFree: (value: boolean) => void;
  onSelectTeacherReview: (value: boolean) => void;
  onResumeDraft: () => void;
  onDiscardDraft: () => void;
  onRetry: () => void;
  onStart: (mode: TestMode) => void;
}

/** Arrow, Home and End keys move the choice inside a radio group. */
function handleRadioKeys(event: KeyboardEvent<HTMLButtonElement>): void {
  const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
  if (!keys.includes(event.key)) return;
  const group = event.currentTarget.closest('[role="radiogroup"]');
  if (!group) return;
  const radios = Array.from(
    group.querySelectorAll<HTMLButtonElement>('[role="radio"]'),
  );
  const index = radios.indexOf(event.currentTarget);
  if (index < 0 || radios.length === 0) return;
  let next = index;
  if (event.key === "ArrowRight" || event.key === "ArrowDown") {
    next = (index + 1) % radios.length;
  } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
    next = (index - 1 + radios.length) % radios.length;
  } else if (event.key === "Home") {
    next = 0;
  } else {
    next = radios.length - 1;
  }
  event.preventDefault();
  radios[next]?.focus();
  radios[next]?.click();
}

const MODE_KEYS: Record<
  TestMode,
  { name: string; summary: string; minutes: string }
> = {
  full: {
    name: "setup.modeFullName",
    summary: "setup.modeFullSummary",
    minutes: "setup.modeFullMinutes",
  },
  quick: {
    name: "setup.modeQuickName",
    summary: "setup.modeQuickSummary",
    minutes: "setup.modeQuickMinutes",
  },
};

/** Setup screen where the candidate picks a test and format before starting. */
export function TestSetup({
  mode,
  tests,
  selectedTestId,
  loading,
  error,
  handsFree,
  teacherReview,
  resume,
  onSelectMode,
  onSelectTest,
  onSelectHandsFree,
  onSelectTeacherReview,
  onResumeDraft,
  onDiscardDraft,
  onRetry,
  onStart,
}: TestSetupProps) {
  const { t } = useI18n();
  const selectedTest =
    tests.find((test) => test.id === selectedTestId) ?? tests[0] ?? null;
  const fullCount = selectedTest?.questions.length ?? 0;
  const quickCount = selectedTest
    ? quickQuestionsForTest(selectedTest.questions).length
    : 0;
  const groupedTests = TEST_SUBJECTS.map((subject) => ({
    subject,
    tests: tests.filter(
      (test) => normalizeSubject(test.subject) === subject,
    ),
  })).filter((group) => group.tests.length > 0);
  const selectedLevel = selectedTest
    ? testDifficulty(selectedTest.questions)
    : null;
  const [voiceConsent, setVoiceConsent] = useState(false);
  const canStart =
    !loading && !error && Boolean(selectedTest) && voiceConsent;

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-line/70">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-3 px-5 sm:px-8">
          <Logo />
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageToggle />
            <Link
              href="/"
              aria-label={t("setup.backHome")}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-cream hover:text-ink sm:px-4"
            >
              <ArrowLeft size={15} aria-hidden />
              <span className="hidden sm:inline">{t("setup.backHome")}</span>
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content" className="relative overflow-hidden">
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
              {t("setup.eyebrow")}
            </p>
            <h1 className="mt-4 font-display text-[2.7rem] font-semibold leading-[1.02] tracking-[-0.03em] text-ink sm:text-6xl">
              {t("setup.title1")}{" "}
              <span className="italic text-accent">{t("setup.title2")}</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              {t("setup.subtitle")}
            </p>
          </div>

          <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="animate-fade-up [animation-delay:80ms]">
              {resume ? (
                <div className="mb-5 flex flex-col gap-4 rounded-[1.6rem] bg-ink p-5 text-paper ring-1 ring-ink sm:flex-row sm:items-center sm:justify-between sm:p-6">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-lime">
                      {t("setup.resumeTitle")}
                    </p>
                    <p className="mt-1.5 font-display text-xl font-semibold leading-tight tracking-[-0.02em]">
                      {resume.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-paper/70">
                      {t("setup.resumeDetail", {
                        current: resume.questionNumber,
                        total: resume.total,
                        answered: resume.answered,
                      })}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={onResumeDraft}
                      className="inline-flex items-center gap-1.5 rounded-full bg-paper px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-cream"
                    >
                      {t("setup.resumeButton")}
                      <ArrowRight size={15} aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={onDiscardDraft}
                      className="rounded-full px-4 py-2.5 text-sm font-semibold text-paper/80 transition-colors hover:bg-white/10 hover:text-paper"
                    >
                      {t("setup.resumeDiscard")}
                    </button>
                  </div>
                </div>
              ) : null}
              <div className="rounded-[1.6rem] bg-cream/80 p-5 ring-1 ring-line sm:p-6">
                <label
                  htmlFor="test-select"
                  className="flex items-center gap-2 text-sm font-semibold text-ink"
                >
                  <Lightbulb size={16} className="text-accent" aria-hidden />
                  {t("setup.chooseTest")}
                </label>
                <div className="mt-3 min-h-[186px] sm:min-h-[155px] xl:min-h-[131px]">
                {loading ? (
                  <p className="text-sm text-muted">{t("setup.loading")}</p>
                ) : error ? (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <p className="text-sm leading-relaxed text-accent">
                      {error}
                    </p>
                    <button
                      type="button"
                      onClick={onRetry}
                      className={`${SECONDARY} px-4 py-2 text-xs`}
                    >
                      {t("setup.tryAgain")}
                    </button>
                  </div>
                ) : tests.length === 0 ? (
                  <p className="text-sm leading-relaxed text-muted">
                    {t("setup.noTests")}
                  </p>
                ) : (
                  <>
                    <select
                      id="test-select"
                      value={selectedTest?.id ?? ""}
                      onChange={(event) => onSelectTest(event.target.value)}
                      className="w-full rounded-2xl border-0 bg-white/80 px-4 py-3 text-base font-medium text-ink ring-1 ring-line focus:ring-2 focus:ring-ink focus:outline-none"
                    >
                      {groupedTests.map((group) => (
                        <optgroup
                          key={group.subject}
                          label={t(`subject.${group.subject}`)}
                        >
                          {group.tests.map((test) => (
                            <option key={test.id} value={test.id}>
                              {test.title}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                    {selectedTest ? (
                      <div className="mt-3">
                        <p className="text-sm leading-relaxed text-muted">
                          {selectedTest.summary || t("setup.defaultSummary")}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-sage px-3 py-1 text-[11px] font-semibold text-ink/70">
                            {t(
                              `subject.${normalizeSubject(selectedTest.subject)}`,
                            )}
                          </span>
                          {selectedLevel ? (
                            <span className="rounded-full bg-accent-soft px-3 py-1 text-[11px] font-semibold text-accent">
                              {t(`level.${selectedLevel}`)}
                            </span>
                          ) : null}
                          <span className="rounded-full bg-paper px-3 py-1 text-[11px] font-semibold text-ink/70 ring-1 ring-line">
                            {t("setup.questionCount", {
                              count: selectedTest.questions.length,
                            })}
                          </span>
                          <span className="rounded-full bg-paper px-3 py-1 text-[11px] font-semibold text-ink/70 ring-1 ring-line">
                            {t("setup.testsAvailable", { count: tests.length })}
                          </span>
                        </div>
                      </div>
                    ) : null}
                  </>
                )}
                </div>
              </div>

              <div
                role="radiogroup"
                aria-label={t("setup.formatLabel")}
                className="mt-5 grid gap-4 sm:grid-cols-2"
              >
                {(Object.keys(TEST_MODES) as TestMode[]).map((key) => {
                  const selected = mode === key;
                  const labels = MODE_KEYS[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => onSelectMode(key)}
                      onKeyDown={handleRadioKeys}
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
                        {t(labels.name)}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-muted">
                        {t(labels.summary)}
                      </p>
                      <div className="mt-5 flex flex-wrap items-center gap-2 pt-1">
                        <span className="rounded-full bg-paper px-3 py-1 text-[11px] font-semibold text-ink/70 ring-1 ring-line">
                          {t(labels.minutes)}
                        </span>
                        <span className="rounded-full bg-paper px-3 py-1 text-[11px] font-semibold text-ink/70 ring-1 ring-line">
                          {t("setup.questionCount", {
                            count: key === "full" ? fullCount : quickCount,
                          })}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 rounded-[1.6rem] bg-cream/80 p-5 ring-1 ring-line sm:p-6">
                <p
                  id="answer-flow-label"
                  className="flex items-center gap-2 text-sm font-semibold text-ink"
                >
                  <AudioLines size={16} className="text-accent" aria-hidden />
                  {t("setup.flowLabel")}
                </p>
                <div
                  role="radiogroup"
                  aria-labelledby="answer-flow-label"
                  className="mt-3 grid gap-3 sm:grid-cols-2"
                >
                  {([true, false] as const).map((value) => {
                    const selected = handsFree === value;
                    return (
                      <button
                        key={value ? "hands-free" : "tap"}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        tabIndex={selected ? 0 : -1}
                        onClick={() => onSelectHandsFree(value)}
                        onKeyDown={handleRadioKeys}
                        className={`flex flex-col rounded-2xl p-4 text-left transition-all ${
                          selected
                            ? "bg-paper ring-2 ring-ink shadow-[0_12px_30px_-24px_rgba(20,38,31,0.55)]"
                            : "bg-white/50 ring-1 ring-line hover:bg-paper/80"
                        }`}
                      >
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-ink">
                            {value
                              ? t("setup.flowHandsFreeName")
                              : t("setup.flowTapName")}
                          </span>
                          <span
                            className={`grid h-5 w-5 place-items-center rounded-full ring-1 ${
                              selected
                                ? "bg-ink text-paper ring-ink"
                                : "text-transparent ring-line"
                            }`}
                          >
                            <Check size={12} strokeWidth={3} aria-hidden />
                          </span>
                        </span>
                        <span className="mt-1.5 text-xs leading-relaxed text-muted">
                          {value
                            ? t("setup.flowHandsFreeSummary")
                            : t("setup.flowTapSummary")}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 text-xs leading-relaxed text-muted">
                  {t("setup.flowHint")}
                </p>
              </div>

              <div className="mt-5 rounded-[1.6rem] bg-cream/80 p-5 ring-1 ring-line sm:p-6">
                <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Lightbulb size={16} className="text-accent" aria-hidden />
                  {t("setup.beforeTitle")}
                </div>
                <ul className="mt-3 grid gap-2.5 text-sm leading-relaxed text-muted sm:grid-cols-2 sm:gap-x-5 sm:gap-y-3">
                  <li>{t("setup.before1")}</li>
                  <li>{t("setup.before2")}</li>
                  <li>{t("setup.before3")}</li>
                  <li>{t("setup.before4")}</li>
                </ul>
              </div>

              <div className="mt-5 rounded-[1.6rem] bg-cream/80 p-5 ring-1 ring-line sm:p-6">
                <p className="text-sm font-semibold text-ink">
                  {t("setup.consentTitle")}
                </p>
                <label className="mt-3 flex items-start gap-3 text-sm leading-relaxed text-ink/80">
                  <input
                    type="checkbox"
                    checked={voiceConsent}
                    onChange={(event) => setVoiceConsent(event.target.checked)}
                    className="mt-0.5 h-5 w-5 shrink-0 accent-ink"
                  />
                  <span>
                    {t("setup.consentBefore")}{" "}
                    <Link
                      href="/privacy"
                      className="font-semibold text-accent underline-offset-2 hover:underline"
                    >
                      {t("footer.privacy")}
                    </Link>
                    {t("setup.consentAfter")}
                  </span>
                </label>
                <label className="mt-4 flex items-start gap-3 border-t border-line/70 pt-4 text-sm leading-relaxed text-ink/80">
                  <input
                    type="checkbox"
                    checked={teacherReview}
                    onChange={(event) =>
                      onSelectTeacherReview(event.target.checked)
                    }
                    className="mt-0.5 h-5 w-5 shrink-0 accent-ink"
                  />
                  <span>
                    <span className="font-semibold text-ink">
                      {t("setup.teacherLabel")}
                    </span>{" "}
                    {t("setup.teacherText")}
                  </span>
                </label>
              </div>

              <button
                type="button"
                onClick={() => onStart(mode)}
                disabled={!canStart}
                className={`${PRIMARY} mt-6 w-full py-4 text-base sm:w-auto sm:min-w-[270px]`}
              >
                {mode === "full"
                  ? t("setup.startFull")
                  : t("setup.startQuick")}
                <ArrowRight size={17} aria-hidden />
              </button>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                {t("setup.noSignup")}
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
                  {t("setup.whatYouGet")}
                </p>
                <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-[-0.02em]">
                  {t("setup.reportTitle")}
                </h2>
                <ul className="mt-6 space-y-4">
                  {SETUP_POINTS.map((point) => {
                    const Icon = point.icon;
                    return (
                      <li key={point.titleKey} className="flex items-start gap-3">
                        <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white/[0.07] text-lime ring-1 ring-white/10">
                          <Icon size={15} aria-hidden />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-paper">
                            {t(point.titleKey)}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-paper/60">
                            {t(point.textKey)}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-7 rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
                  <p className="text-xs leading-relaxed text-paper/65">
                    <span className="font-semibold text-paper">
                      {t("setup.privacyLabel")}
                    </span>{" "}
                    {t("setup.privacyText")}{" "}
                    <Link
                      href="/privacy"
                      className="font-semibold text-paper underline-offset-2 hover:underline"
                    >
                      {t("footer.privacy")}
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
