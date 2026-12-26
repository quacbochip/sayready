"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  FilePlus2,
  LockKeyhole,
  LogOut,
  Pencil,
  Trash2,
  Upload,
} from "lucide-react";

import { Logo } from "@/components/Logo";
import {
  normalizeSubject,
  type PracticeTest,
} from "@/lib/tests/schema";

import { ScoringHealthPanel } from "./ScoringHealthPanel";
import { TeacherRequestsPanel } from "./TeacherRequestsPanel";
import { TestEditor } from "./TestEditor";

const PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper transition-all hover:bg-ink-2 disabled:cursor-not-allowed disabled:opacity-50";
const SECONDARY =
  "inline-flex items-center justify-center gap-2 rounded-full bg-transparent px-5 py-3 text-sm font-semibold text-ink ring-1 ring-line transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50";
const FIELD =
  "w-full rounded-xl border-0 bg-white/80 px-3.5 py-2.5 text-sm leading-relaxed text-ink ring-1 ring-line placeholder:text-muted focus:ring-2 focus:ring-ink focus:outline-none";

const IMPORT_EXAMPLE = `[
  {
    "title": "Work and daily routines",
    "summary": "A mock test about jobs, habits and study.",
    "subject": "work",
    "questions": [
      {
        "part": 1,
        "level": "easy",
        "topic": "Your work",
        "prompt": "Do you work or are you a student?",
        "hint": "Answer in 2–3 sentences. Add one reason."
      },
      {
        "part": 2,
        "level": "medium",
        "topic": "A busy day",
        "prompt": "Describe a day when you were very busy.",
        "bullets": ["when it was", "what you did", "how you felt", "and explain why it was busy"],
        "hint": "Use all four points. Speak for 90–120 seconds."
      },
      {
        "part": 3,
        "level": "hard",
        "topic": "Work and study",
        "prompt": "Why do some people prefer to study at home?",
        "hint": "Give an opinion, explain it, then add an example."
      }
    ]
  }
]`;

type View = "loading" | "login" | "manager";

async function fetchAdminTests(): Promise<{
  unauthorized?: boolean;
  tests?: PracticeTest[];
  error?: string;
}> {
  try {
    const response = await fetch("/api/admin/tests", { cache: "no-store" });
    if (response.status === 401) return { unauthorized: true };
    const data = (await response.json().catch(() => ({}))) as {
      tests?: PracticeTest[];
      error?: string;
    };
    if (!response.ok || !Array.isArray(data.tests)) {
      return { error: data.error || "We could not load the tests." };
    }
    return { tests: data.tests };
  } catch {
    return { error: "We could not load the tests. Check your connection." };
  }
}

/** Admin area for creating, editing and hiding practice tests. */
export function AdminConsole() {
  const [view, setView] = useState<View>("loading");
  const [tests, setTests] = useState<PracticeTest[]>([]);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<PracticeTest | null | "new">(null);
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState("");
  const [importResult, setImportResult] = useState<string | null>(null);
  const [tab, setTab] = useState<"tests" | "requests" | "health">("tests");
  const handleUnauthorized = useCallback(() => setView("login"), []);

  const loadTests = async () => {
    const result = await fetchAdminTests();
    if (result.unauthorized) {
      setView("login");
      return;
    }
    if (!result.tests) {
      setError(result.error || "We could not load the tests.");
      setView("login");
      return;
    }
    setError(null);
    setTests(result.tests);
    setView("manager");
  };

  useEffect(() => {
    let cancelled = false;
    void fetchAdminTests().then((result) => {
      if (cancelled) return;
      if (result.unauthorized) {
        setView("login");
        return;
      }
      if (!result.tests) {
        setError(result.error || "We could not load the tests.");
        setView("login");
        return;
      }
      setError(null);
      setTests(result.tests);
      setView("manager");
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        setError(data.error || "We could not sign you in.");
        return;
      }
      setPassword("");
      await loadTests();
    } catch {
      setError("We could not sign you in. Check your connection.");
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      setTests([]);
      setEditing(null);
      setShowImport(false);
      setTab("tests");
      setNotice(null);
      setError(null);
      setView("login");
    }
  };

  const toggleActive = async (test: PracticeTest) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch(`/api/admin/tests/${test.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !test.active }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        test?: PracticeTest;
        error?: string;
      };
      if (response.status === 401) {
        setView("login");
        return;
      }
      if (!response.ok || !data.test) {
        throw new Error(data.error || "We could not update the test.");
      }
      const updated = data.test;
      setTests((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      setNotice(
        updated.active
          ? `“${updated.title}” is now visible to users.`
          : `“${updated.title}” is now hidden from users.`,
      );
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "We could not update the test. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  const removeTest = async (test: PracticeTest) => {
    if (
      !window.confirm(
        `Delete “${test.title}”? This cannot be undone.`,
      )
    ) {
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch(`/api/admin/tests/${test.id}`, {
        method: "DELETE",
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (response.status === 401) {
        setView("login");
        return;
      }
      if (!response.ok) {
        throw new Error(data.error || "We could not delete the test.");
      }
      setTests((current) => current.filter((item) => item.id !== test.id));
      setNotice(`Deleted “${test.title}”.`);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "We could not delete the test. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSaved = (test: PracticeTest, created: boolean) => {
    setTests((current) => {
      const exists = current.some((item) => item.id === test.id);
      return exists
        ? current.map((item) => (item.id === test.id ? test : item))
        : [...current, test];
    });
    setEditing(null);
    setError(null);
    setNotice(created ? `Added “${test.title}”.` : `Saved “${test.title}”.`);
  };

  const handleImport = async () => {
    setBusy(true);
    setError(null);
    setImportResult(null);
    let parsed: unknown;
    try {
      parsed = JSON.parse(importText);
    } catch {
      setImportResult("That is not valid JSON. Check the brackets and quotes.");
      setBusy(false);
      return;
    }
    try {
      const response = await fetch("/api/admin/tests/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const data = (await response.json().catch(() => ({}))) as {
        imported?: number;
        failures?: { index: number; error: string }[];
        error?: string;
      };
      if (response.status === 401) {
        setView("login");
        return;
      }
      if (!response.ok) {
        throw new Error(data.error || "We could not import the tests.");
      }
      const failures = Array.isArray(data.failures) ? data.failures : [];
      const imported = data.imported ?? 0;
      setImportResult(
        `Added ${imported} test${imported === 1 ? "" : "s"}.` +
          (failures.length > 0
            ? ` ${failures.length} failed: ${failures
                .slice(0, 3)
                .map((failure) => `#${failure.index + 1} ${failure.error}`)
                .join(" ")}`
            : ""),
      );
      if (imported > 0) {
        setImportText("");
        await loadTests();
      }
    } catch (caught) {
      setImportResult(
        caught instanceof Error
          ? caught.message
          : "We could not import the tests. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  const activeCount = tests.filter((test) => test.active).length;

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-line/70">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-3 px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <Logo compact />
            <span className="rounded-full bg-sage px-3 py-1 text-[11px] font-bold uppercase tracking-[0.13em] text-ink/70">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/test"
              className="hidden items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium text-muted transition-colors hover:bg-cream hover:text-ink sm:inline-flex"
            >
              Test page
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium text-muted transition-colors hover:bg-cream hover:text-ink"
            >
              <ArrowLeft size={15} aria-hidden />
              Home
            </Link>
            {view === "manager" ? (
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-ink/70 transition-colors hover:bg-cream hover:text-ink"
              >
                <LogOut size={15} aria-hidden />
                <span className="hidden sm:inline">Log out</span>
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <main id="main-content" className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 top-0 h-96 w-96 rounded-full bg-accent-soft/70 blur-3xl"
        />

        {view === "loading" ? (
          <div className="relative mx-auto flex max-w-6xl items-center justify-center px-5 py-24 sm:px-8">
            <p className="text-sm text-muted">Loading admin area…</p>
          </div>
        ) : null}

        {view === "login" ? (
          <div className="relative mx-auto max-w-md px-5 py-14 sm:px-8 sm:py-20">
            <div className="animate-fade-up rounded-[2rem] bg-cream p-6 ring-1 ring-line sm:p-8">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent-soft text-accent">
                <LockKeyhole size={21} aria-hidden />
              </span>
              <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
                Admin area
              </p>
              <h1 className="mt-2 font-display text-3xl font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-4xl">
                Sign in to manage tests.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Enter the admin password to add, edit or hide practice tests.
              </p>
              {error ? (
                <p
                  role="alert"
                  className="mt-5 rounded-2xl bg-accent-soft px-4 py-3 text-sm leading-relaxed text-ink/90 ring-1 ring-accent/20"
                >
                  {error}
                </p>
              ) : null}
              <form onSubmit={handleLogin} className="mt-5">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-ink/70"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  placeholder="Enter the admin password"
                  className={`${FIELD} mt-1.5`}
                />
                <button
                  type="submit"
                  disabled={busy || password.length === 0}
                  className={`${PRIMARY} mt-5 w-full`}
                >
                  {busy ? "Signing in…" : "Sign in"}
                </button>
              </form>
            </div>
          </div>
        ) : null}

        {view === "manager" ? (
          <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-8 sm:pt-12">
            {editing !== null ? (
              <TestEditor
                key={editing === "new" ? "new" : editing.id}
                initial={editing === "new" ? null : editing}
                onCancel={() => setEditing(null)}
                onSaved={handleSaved}
              />
            ) : (
              <>
                <div className="mb-6 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTab("tests")}
                    aria-pressed={tab === "tests"}
                    className={`${tab === "tests" ? PRIMARY : SECONDARY} px-4 py-2 text-xs`}
                  >
                    Tests
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("requests")}
                    aria-pressed={tab === "requests"}
                    className={`${tab === "requests" ? PRIMARY : SECONDARY} px-4 py-2 text-xs`}
                  >
                    Teacher requests
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("health")}
                    aria-pressed={tab === "health"}
                    className={`${tab === "health" ? PRIMARY : SECONDARY} px-4 py-2 text-xs`}
                  >
                    Scoring health
                  </button>
                </div>
                {tab === "requests" ? (
                  <TeacherRequestsPanel
                    onUnauthorized={handleUnauthorized}
                  />
                ) : tab === "health" ? (
                  <ScoringHealthPanel onUnauthorized={handleUnauthorized} />
                ) : (
                  <>
                <div className="animate-fade-up flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
                      Speaking tests
                    </p>
                    <h1 className="mt-2 font-display text-[2.3rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl">
                      Manage your tests.
                    </h1>
                    <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
                      Add, edit, hide or remove practice tests. Active tests
                      appear on the test page for users.
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-cream px-3 py-1 text-[11px] font-semibold text-ink/70 ring-1 ring-line">
                        {tests.length} tests
                      </span>
                      <span className="rounded-full bg-cream px-3 py-1 text-[11px] font-semibold text-ink/70 ring-1 ring-line">
                        {activeCount} active
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setNotice(null);
                        setError(null);
                        setEditing("new");
                      }}
                      className={PRIMARY}
                    >
                      <FilePlus2 size={16} aria-hidden />
                      New test
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowImport((current) => !current);
                        setImportResult(null);
                      }}
                      className={SECONDARY}
                    >
                      <Upload size={15} aria-hidden />
                      Import tests
                    </button>
                  </div>
                </div>

                {notice ? (
                  <p
                    role="status"
                    className="mt-6 rounded-2xl bg-sage/70 px-4 py-3 text-sm leading-relaxed text-ink/85 ring-1 ring-ink/10"
                  >
                    {notice}
                  </p>
                ) : null}
                {error ? (
                  <p
                    role="alert"
                    className="mt-6 rounded-2xl bg-accent-soft px-4 py-3 text-sm leading-relaxed text-ink/90 ring-1 ring-accent/20"
                  >
                    {error}
                  </p>
                ) : null}

                {showImport ? (
                  <section className="mt-6 rounded-[1.6rem] bg-cream/80 p-5 ring-1 ring-line sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink">
                          Import tests from JSON
                        </h2>
                        <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
                          Paste an array of tests. Each test needs a title and
                          at least one question for Part 1, Part 2 and Part 3.
                          You can add many tests at once.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowImport(false)}
                        className="rounded-full px-3 py-2 text-xs font-semibold text-muted transition-colors hover:bg-paper hover:text-ink"
                      >
                        Close
                      </button>
                    </div>
                    <label
                      htmlFor="import-json"
                      className="mt-4 block text-xs font-semibold text-ink/70"
                    >
                      Tests JSON
                    </label>
                    <textarea
                      id="import-json"
                      value={importText}
                      onChange={(event) => setImportText(event.target.value)}
                      rows={10}
                      placeholder={IMPORT_EXAMPLE}
                      className={`${FIELD} mt-1.5 font-mono text-xs`}
                    />
                    {importResult ? (
                      <p
                        role="status"
                        className="mt-3 rounded-2xl bg-paper px-4 py-3 text-sm leading-relaxed text-ink/85 ring-1 ring-line"
                      >
                        {importResult}
                      </p>
                    ) : null}
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => void handleImport()}
                        disabled={busy || importText.trim().length === 0}
                        className={PRIMARY}
                      >
                        <Upload size={15} aria-hidden />
                        {busy ? "Importing…" : "Import tests"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setImportText(IMPORT_EXAMPLE)}
                        className={`${SECONDARY} px-4 py-2 text-xs`}
                      >
                        Fill example
                      </button>
                    </div>
                  </section>
                ) : null}

                {tests.length === 0 ? (
                  <div className="mt-8 rounded-[1.6rem] bg-cream/80 p-8 text-center ring-1 ring-line">
                    <p className="font-display text-2xl font-semibold text-ink">
                      No tests yet.
                    </p>
                    <p className="mt-2 text-sm text-muted">
                      Press New test to add your first test.
                    </p>
                  </div>
                ) : (
                  <div className="mt-7 space-y-3">
                    {tests.map((test) => {
                      const part1 = test.questions.filter(
                        (question) => question.part === 1,
                      ).length;
                      const part2 = test.questions.filter(
                        (question) => question.part === 2,
                      ).length;
                      const part3 = test.questions.filter(
                        (question) => question.part === 3,
                      ).length;
                      return (
                        <article
                          key={test.id}
                          className="rounded-[1.5rem] bg-cream p-5 ring-1 ring-line sm:p-6"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h2 className="font-display text-xl font-semibold leading-snug tracking-[-0.015em] text-ink">
                                  {test.title}
                                </h2>
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] ${
                                    test.active
                                      ? "bg-lime/80 text-ink"
                                      : "bg-paper text-muted ring-1 ring-line"
                                  }`}
                                >
                                  {test.active ? "Active" : "Hidden"}
                                </span>
                              </div>
                              {test.summary ? (
                                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                                  {test.summary}
                                </p>
                              ) : null}
                              <div                         className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-ink/75">
                                <span className="rounded-full bg-sage px-2.5 py-1">
                                  {normalizeSubject(test.subject)}
                                </span>
                                <span className="rounded-full bg-paper px-2.5 py-1 ring-1 ring-line">
                                  {test.questions.length} questions
                                </span>
                                <span className="rounded-full bg-paper px-2.5 py-1 ring-1 ring-line">
                                  P1: {part1} · P2: {part2} · P3: {part3}
                                </span>
                              </div>
                            </div>
                            <div className="flex shrink-0 flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setNotice(null);
                                  setError(null);
                                  setEditing(test);
                                }}
                                className={`${SECONDARY} px-4 py-2 text-xs`}
                              >
                                <Pencil size={13} aria-hidden />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => void toggleActive(test)}
                                disabled={busy}
                                className={`${SECONDARY} px-4 py-2 text-xs`}
                              >
                                {test.active ? (
                                  <EyeOff size={13} aria-hidden />
                                ) : (
                                  <Eye size={13} aria-hidden />
                                )}
                                {test.active ? "Hide" : "Show"}
                              </button>
                              <button
                                type="button"
                                onClick={() => void removeTest(test)}
                                disabled={busy}
                                className="inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-muted ring-1 ring-line transition-colors hover:bg-accent-soft hover:text-accent disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <Trash2 size={13} aria-hidden />
                                Delete
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
                  </>
                )}
              </>
            )}
          </div>
        ) : null}
      </main>
    </div>
  );
}
