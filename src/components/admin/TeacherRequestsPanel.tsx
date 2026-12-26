"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { GraduationCap, RefreshCw, Send } from "lucide-react";

const PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper transition-all hover:bg-ink-2 disabled:cursor-not-allowed disabled:opacity-50";
const SECONDARY =
  "inline-flex items-center justify-center gap-2 rounded-full bg-transparent px-5 py-3 text-sm font-semibold text-ink ring-1 ring-line transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50";
const FIELD =
  "w-full rounded-xl border-0 bg-white/80 px-3.5 py-2.5 text-sm leading-relaxed text-ink ring-1 ring-line placeholder:text-muted/50 focus:ring-2 focus:ring-ink focus:outline-none";

interface RequestAudio {
  questionId: string;
  key: string;
  mime: string;
  sizeBytes: number;
  durationSec: number;
}

interface RequestAnswer {
  questionId: string;
  transcript: string;
  source: string;
  durationSec: number;
  stt: string;
}

interface RequestQuestion {
  id: string;
  part: number;
  prompt: string;
}

interface RequestScore {
  overall: number;
  criteria: Record<string, number>;
  feedback: string;
  teacherName?: string;
}

interface LoadResult {
  unauthorized?: boolean;
  requests?: TeacherRequest[];
  error?: string;
}

interface TeacherRequest {
  id: string;
  createdAt: string;
  email: string;
  lang: string;
  mode: string;
  testTitle: string | null;
  reportId: string | null;
  reportOverall: number | null;
  status: "pending" | "scored";
  questions: RequestQuestion[];
  answers: RequestAnswer[];
  audio: RequestAudio[];
  score: RequestScore | null;
  scoredAt: string | null;
  emailSentAt: string | null;
  deleteAfter: string;
}

const CRITERIA: { key: string; label: string }[] = [
  { key: "fluency", label: "Fluency & coherence" },
  { key: "vocabulary", label: "Lexical resource" },
  { key: "grammar", label: "Grammatical range & accuracy" },
  { key: "pronunciation", label: "Pronunciation" },
];

function formatDate(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function bandOrDash(value: unknown): string {
  return typeof value === "number" && Number.isFinite(value)
    ? value.toFixed(1)
    : "—";
}

function ScoreForm({
  request,
  onUpdated,
  onUnauthorized,
}: {
  request: TeacherRequest;
  onUpdated: (request: TeacherRequest) => void;
  onUnauthorized: () => void;
}) {
  const [overall, setOverall] = useState(
    request.score ? String(request.score.overall) : "",
  );
  const [criteria, setCriteria] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const item of CRITERIA) {
      const value = request.score?.criteria?.[item.key];
      initial[item.key] = typeof value === "number" ? String(value) : "";
    }
    return initial;
  });
  const [teacherName, setTeacherName] = useState(
    request.score?.teacherName ?? "",
  );
  const [feedback, setFeedback] = useState(request.score?.feedback ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const toNumber = (value: string) => {
      const trimmed = value.trim();
      return trimmed === "" ? Number.NaN : Number(trimmed);
    };
    const body = {
      overall: toNumber(overall),
      criteria: Object.fromEntries(
        CRITERIA.map((item) => [item.key, toNumber(criteria[item.key] ?? "")]),
      ),
      feedback,
      teacherName,
    };
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch(`/api/admin/teacher-requests/${request.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (response.status === 401) {
        onUnauthorized();
        return;
      }
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        emailed?: boolean;
        warning?: string;
        request?: TeacherRequest;
      };
      if (!response.ok || !data.request) {
        setError(data.error || "Could not save the score.");
        return;
      }
      onUpdated(data.request);
      if (data.emailed) {
        setNotice("Score saved and emailed to the student.");
      } else {
        setNotice(data.warning || "Score saved, but the email was not sent.");
      }
    } catch {
      setError("Could not save the score. Check your connection.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={(event) => void handleSubmit(event)}
      className="mt-5 rounded-2xl bg-paper p-4 ring-1 ring-line sm:p-5"
    >
      <p className="text-sm font-semibold text-ink">Teacher score</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-5">
        <label className="text-xs font-semibold text-ink/70">
          Overall band
          <input
            type="number"
            step="0.5"
            min="0"
            max="9"
            required
            value={overall}
            onChange={(event) => setOverall(event.target.value)}
            className={`${FIELD} mt-1`}
          />
        </label>
        {CRITERIA.map((item) => (
          <label key={item.key} className="text-xs font-semibold text-ink/70">
            {item.label}
            <input
              type="number"
              step="0.5"
              min="0"
              max="9"
              required
              value={criteria[item.key] ?? ""}
              onChange={(event) =>
                setCriteria((current) => ({
                  ...current,
                  [item.key]: event.target.value,
                }))
              }
              className={`${FIELD} mt-1`}
            />
          </label>
        ))}
      </div>
      <label className="mt-3 block text-xs font-semibold text-ink/70">
        Teacher name (optional)
        <input
          type="text"
          maxLength={80}
          value={teacherName}
          onChange={(event) => setTeacherName(event.target.value)}
          className={`${FIELD} mt-1`}
        />
      </label>
      <label className="mt-3 block text-xs font-semibold text-ink/70">
        Feedback for the student
        <textarea
          rows={5}
          maxLength={5000}
          required
          value={feedback}
          onChange={(event) => setFeedback(event.target.value)}
          placeholder="Band scores, what went well, and the top things to fix before the next test."
          className={`${FIELD} mt-1`}
        />
      </label>
      {error ? (
        <p role="alert" className="mt-3 text-sm font-medium text-red-700">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p
          role="status"
          className="mt-3 rounded-2xl bg-sage/70 px-4 py-2.5 text-sm leading-relaxed text-ink/85 ring-1 ring-ink/10"
        >
          {notice}
        </p>
      ) : null}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={busy} className={PRIMARY}>
          <Send size={15} aria-hidden />
          {busy
            ? "Saving…"
            : request.status === "scored"
              ? "Update score & email again"
              : "Save score & email student"}
        </button>
        {request.emailSentAt ? (
          <span className="text-xs text-muted">
            Result emailed {formatDate(request.emailSentAt)}
          </span>
        ) : null}
      </div>
    </form>
  );
}

function RequestCard({
  request,
  onUpdated,
  onUnauthorized,
}: {
  request: TeacherRequest;
  onUpdated: (request: TeacherRequest) => void;
  onUnauthorized: () => void;
}) {
  const promptFor = (questionId: string) =>
    request.questions.find((item) => item.id === questionId)?.prompt ?? null;
  const audioIndexFor = (questionId: string) =>
    request.audio.findIndex((item) => item.questionId === questionId);

  return (
    <article className="rounded-[1.5rem] bg-cream/80 p-5 ring-1 ring-line sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-xl font-semibold leading-snug tracking-[-0.015em] text-ink">
              {request.email}
            </h2>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] ${
                request.status === "scored"
                  ? "bg-lime/80 text-ink"
                  : "bg-accent-soft text-accent"
              }`}
            >
              {request.status === "scored" ? "Scored" : "New"}
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            Request #{request.id} · {formatDate(request.createdAt)} ·{" "}
            {request.testTitle || "Speaking test"} ·{" "}
            {request.mode === "quick" ? "Quick practice" : "Full mock"}
            {request.reportOverall !== null
              ? ` · App estimate ${bandOrDash(request.reportOverall)}`
              : ""}
          </p>
          <p className="mt-1 text-xs text-muted">
            Recordings are deleted after {formatDate(request.deleteAfter)}.
          </p>
        </div>
        <span className="rounded-full bg-paper px-3 py-1 text-[11px] font-semibold text-ink/70 ring-1 ring-line">
          {request.audio.length} recordings
        </span>
      </div>

      {request.score ? (
        <div className="mt-4 rounded-2xl bg-white/70 p-4 text-sm leading-relaxed text-ink/85 ring-1 ring-line">
          <p className="font-semibold text-ink">
            Teacher overall band: {bandOrDash(request.score.overall)}
          </p>
          <p className="mt-1 text-xs text-ink/70">
            {CRITERIA.map(
              (item) =>
                `${item.label}: ${bandOrDash(request.score?.criteria?.[item.key])}`,
            ).join(" · ")}
          </p>
          <p className="mt-2 whitespace-pre-wrap">{request.score.feedback}</p>
          {request.score.teacherName ? (
            <p className="mt-2 text-xs text-muted">
              Scored by {request.score.teacherName} ·{" "}
              {formatDate(request.scoredAt)}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-4 space-y-3">
        {request.answers.map((answer, index) => {
          const prompt = promptFor(answer.questionId);
          const audioIndex = audioIndexFor(answer.questionId);
          return (
            <div
              key={`${answer.questionId}-${index}`}
              className="rounded-2xl bg-white/60 p-4 ring-1 ring-line"
            >
              <p className="text-xs font-semibold text-accent">
                Answer {index + 1} · {answer.source}
                {answer.durationSec > 0
                  ? ` · ${Math.round(answer.durationSec)}s`
                  : ""}
              </p>
              {prompt ? (
                <p className="mt-1 text-sm font-semibold text-ink">{prompt}</p>
              ) : (
                <p className="mt-1 text-xs text-muted">{answer.questionId}</p>
              )}
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink/80">
                {answer.transcript}
              </p>
              {audioIndex >= 0 ? (
                <audio
                  controls
                  preload="none"
                  src={`/api/admin/teacher-requests/${request.id}/audio/${audioIndex}`}
                  className="mt-3 h-10 w-full"
                >
                  Your browser cannot play this recording.
                </audio>
              ) : (
                <p className="mt-2 text-xs text-muted">No recording saved.</p>
              )}
            </div>
          );
        })}
      </div>

      {request.status === "scored" && request.emailSentAt ? (
        <details className="mt-4">
          <summary className="cursor-pointer text-sm font-semibold text-ink/70">
            Update score or resend the email
          </summary>
          <ScoreForm
            request={request}
            onUpdated={onUpdated}
            onUnauthorized={onUnauthorized}
          />
        </details>
      ) : (
        <ScoreForm
          request={request}
          onUpdated={onUpdated}
          onUnauthorized={onUnauthorized}
        />
      )}
    </article>
  );
}

/** Admin list of real-teacher requests with playback and a scoring form. */
export function TeacherRequestsPanel({
  onUnauthorized,
}: {
  onUnauthorized: () => void;
}) {
  const [requests, setRequests] = useState<TeacherRequest[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchRequests = useCallback(async (): Promise<LoadResult> => {
    try {
      const response = await fetch("/api/admin/teacher-requests", {
        cache: "no-store",
      });
      if (response.status === 401) return { unauthorized: true };
      const data = (await response.json().catch(() => ({}))) as {
        requests?: TeacherRequest[];
        error?: string;
      };
      if (!response.ok || !Array.isArray(data.requests)) {
        return {
          error: data.error || "We could not load the teacher requests.",
        };
      }
      return { requests: data.requests };
    } catch {
      return { error: "We could not load the teacher requests." };
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void fetchRequests().then((result) => {
      if (cancelled) return;
      if (result.unauthorized) {
        onUnauthorized();
        return;
      }
      if (result.requests) {
        setRequests(result.requests);
        setError(null);
      } else {
        setError(result.error || "We could not load the teacher requests.");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [fetchRequests, onUnauthorized]);

  const refresh = async () => {
    const result = await fetchRequests();
    if (result.unauthorized) {
      setRefreshing(false);
      onUnauthorized();
      return;
    }
    if (result.requests) {
      setRequests(result.requests);
      setError(null);
    } else {
      setError(result.error || "We could not load the teacher requests.");
    }
    setRefreshing(false);
  };

  const handleUpdated = (updated: TeacherRequest) => {
    setRequests((current) =>
      current
        ? current.map((item) => (item.id === updated.id ? updated : item))
        : current,
    );
  };

  const pendingCount =
    requests?.filter((item) => item.status === "pending").length ?? 0;

  return (
    <div className="animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
            Real teacher review
          </p>
          <h1 className="mt-2 font-display text-[2.3rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl">
            Teacher requests.
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
            Listen to each student&apos;s saved answers, enter the band scores
            and feedback, then send the result by email. Recordings are
            deleted automatically 30 days after the request.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-cream px-3 py-1 text-[11px] font-semibold text-ink/70 ring-1 ring-line">
              {requests?.length ?? 0} requests
            </span>
            <span className="rounded-full bg-cream px-3 py-1 text-[11px] font-semibold text-ink/70 ring-1 ring-line">
              {pendingCount} waiting
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setRefreshing(true);
            void refresh();
          }}
          disabled={refreshing}
          className={SECONDARY}
        >
          <RefreshCw size={15} aria-hidden />
          {refreshing ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-6 rounded-2xl bg-accent-soft px-4 py-3 text-sm leading-relaxed text-ink/90 ring-1 ring-accent/20"
        >
          {error}
        </p>
      ) : null}

      {requests === null && !error ? (
        <p className="mt-8 text-sm text-muted">Loading teacher requests…</p>
      ) : null}

      {requests && requests.length === 0 ? (
        <div className="mt-8 rounded-[1.6rem] bg-cream/80 p-8 text-center ring-1 ring-line">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-sage text-ink">
            <GraduationCap size={21} aria-hidden />
          </span>
          <p className="mt-4 font-display text-2xl font-semibold text-ink">
            No teacher requests yet.
          </p>
          <p className="mt-2 text-sm text-muted">
            Students can send a test here when they tick the real teacher
            option before a test and request a score on the report page.
          </p>
        </div>
      ) : null}

      {requests && requests.length > 0 ? (
        <div className="mt-7 space-y-4">
          {requests.map((request) => (
            <RequestCard
              key={request.id}
              request={request}
              onUpdated={handleUpdated}
              onUnauthorized={onUnauthorized}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
