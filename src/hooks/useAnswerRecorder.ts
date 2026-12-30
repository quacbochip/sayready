"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { notifyTimerEnd } from "@/lib/audio";
import {
  NO_SPEECH_STOP_MS,
  SILENCE_POLL_MS,
  SILENCE_STOP_MS,
  SILENCE_THRESHOLD_RMS,
  SPEECH_START_MS,
} from "@/lib/hands-free";
import { micErrorMessage, translate, type Lang } from "@/lib/i18n";
import {
  createSilenceDetector,
  rmsFromSamples,
} from "@/lib/silence-detector";
import {
  getSpeechRecognitionCtor,
  isBrowserSpeechSupported,
  type SpeechRecognitionLike,
} from "@/lib/speech-recognition";
import { transcribeWithServer } from "@/lib/transcription-client";

type RecorderPhase = "idle" | "recording" | "transcribing" | "review";

/** Short reason code for a failed microphone start. */
export type MicErrorKind =
  | "blocked"
  | "prompt"
  | "notfound"
  | "busy"
  | "unsupported"
  | "generic";

/** Reads the browser permission state for the microphone, if supported. */
async function micPermissionState(): Promise<PermissionState | null> {
  try {
    if (typeof navigator === "undefined" || !navigator.permissions?.query) {
      return null;
    }
    const status = await navigator.permissions.query({
      name: "microphone" as PermissionName,
    });
    return status.state;
  } catch {
    return null;
  }
}

async function micErrorKind(error: unknown): Promise<MicErrorKind> {
  const name = (error as { name?: string } | null)?.name;
  if (name === "NotAllowedError" || name === "SecurityError") {
    // A denied permission stays "denied". A prompt that was closed without an
    // answer stays "prompt", so only a real denial counts as blocked.
    const state = await micPermissionState();
    return state === "prompt" ? "prompt" : "blocked";
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") return "notfound";
  if (name === "NotReadableError") return "busy";
  return "generic";
}

const RESTART_DELAY_MS = 250;
const MAX_NETWORK_RETRIES = 3;
const FATAL_RECOGNITION_ERRORS = new Set([
  "not-allowed",
  "service-not-allowed",
  "audio-capture",
  "language-not-supported",
]);

interface RecorderMeta {
  durationSec: number;
  source: "voice";
  stt: "deepgram" | "browser";
  confidence: number | null;
}

function subscribeToNothing(): () => void {
  return () => {};
}

function getServerSpeechSnapshot(): boolean {
  return false;
}

/**
 * Records a spoken answer and exposes live captions, transcript, and review
 * state. With handsFree on, recording also stops by itself after a pause.
 */
export function useAnswerRecorder(
  maxSeconds: number,
  lang: Lang = "en",
  options: { handsFree?: boolean } = {},
) {
  const handsFree = options.handsFree === true;
  const [phase, setPhase] = useState<RecorderPhase>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [transcript, setTranscriptState] = useState("");
  const [liveFinal, setLiveFinal] = useState("");
  const [liveInterim, setLiveInterim] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [errorKind, setErrorKind] = useState<MicErrorKind | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [meta, setMeta] = useState<RecorderMeta | null>(null);
  const browserSpeechSupported = useSyncExternalStore(
    subscribeToNothing,
    isBrowserSpeechSupported,
    getServerSpeechSnapshot,
  );

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedAtRef = useRef(0);
  const stoppingRef = useRef(false);
  const startingRef = useRef(false);
  const durationRef = useRef(0);
  const limitRef = useRef(maxSeconds);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const recognitionWantedRef = useRef(false);
  const recognitionCommittedRef = useRef("");
  const recognitionRestartTimerRef = useRef<number | null>(null);
  const recognitionRetriesRef = useRef(0);
  const startRecognitionRef = useRef<() => void>(() => {});
  const browserFinalRef = useRef("");
  const browserInterimRef = useRef("");
  const audioUrlRef = useRef<string | null>(null);
  const tokenRef = useRef(0);
  const localDisabledRef = useRef(false);

  useEffect(() => {
    limitRef.current = maxSeconds;
  }, [maxSeconds]);

  const setTranscript = useCallback((value: string) => {
    setTranscriptState(value);
    if (value.trim()) setError(null);
  }, []);

  const cleanupResources = useCallback((revokeAudio: boolean) => {
    tokenRef.current += 1;
    startingRef.current = false;
    stoppingRef.current = false;
    recognitionWantedRef.current = false;
    recognitionRetriesRef.current = 0;
    localDisabledRef.current = false;

    if (recognitionRestartTimerRef.current !== null) {
      window.clearTimeout(recognitionRestartTimerRef.current);
      recognitionRestartTimerRef.current = null;
    }

    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    if (recognition) {
      recognition.onresult = null;
      recognition.onend = null;
      recognition.onerror = null;
      try {
        recognition.abort();
      } catch {
        // The browser may already have stopped it.
      }
    }

    const recorder = mediaRecorderRef.current;
    mediaRecorderRef.current = null;
    if (recorder) {
      recorder.ondataavailable = null;
      recorder.onstop = null;
      recorder.onerror = null;
      if (recorder.state !== "inactive") {
        try {
          recorder.stop();
        } catch {
          // Ignore a recorder that is already stopped.
        }
      }
    }

    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    if (revokeAudio && audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => cleanupResources(true);
  }, [cleanupResources]);

  const reset = useCallback(() => {
    cleanupResources(true);
    setPhase("idle");
    setElapsed(0);
    setTranscriptState("");
    setLiveFinal("");
    setLiveInterim("");
    setError(null);
    setErrorKind(null);
    setNote(null);
    setAudioUrl(null);
    setAudioBlob(null);
    setMeta(null);
  }, [cleanupResources]);

  const finalizeRecording = useCallback(async (token: number, mime: string) => {
    const recorder = mediaRecorderRef.current;
    mediaRecorderRef.current = null;
    if (recorder) {
      recorder.ondataavailable = null;
      recorder.onstop = null;
      recorder.onerror = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    recognitionWantedRef.current = false;
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore recognition stop errors.
    }

    if (token !== tokenRef.current) return;

    const chunks = chunksRef.current;
    chunksRef.current = [];
    const blobType = (mime || "audio/webm").split(";")[0] || "audio/webm";
    const blob = new Blob(chunks, { type: blobType });

    if (blob.size > 0) {
      const url = URL.createObjectURL(blob);
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = url;
      setAudioUrl(url);
      setAudioBlob(blob);
    } else {
      setAudioBlob(null);
    }

    const duration = durationRef.current;
    const serverResult =
      blob.size > 1000
        ? await transcribeWithServer(blob, blobType, duration)
        : ({ status: "failed" } as const);
    if (token !== tokenRef.current) return;

    const serverText = serverResult.status === "ok" ? serverResult.transcript : "";
    const confidence = serverResult.status === "ok" ? serverResult.confidence : null;
    const usedDeepgram = serverResult.status === "ok";
    const botCheckFailed = serverResult.status === "bot_check_failed";

    // Give the browser recognizer a moment to deliver its final words.
    await new Promise((resolve) => window.setTimeout(resolve, 450));
    if (token !== tokenRef.current) return;

    const localText = [browserFinalRef.current, browserInterimRef.current]
      .filter(Boolean)
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
    const finalText = serverText || localText;

    setTranscriptState(finalText);
    setLiveFinal("");
    setLiveInterim("");
    setMeta({
      durationSec: duration,
      source: "voice",
      stt: usedDeepgram ? "deepgram" : "browser",
      confidence: usedDeepgram ? confidence : null,
    });

    if (!finalText) {
      setError(
        translate(lang, botCheckFailed ? "error.botCheck" : "mic.noWords"),
      );
      setErrorKind(null);
      setNote(null);
    } else {
      setError(null);
      setErrorKind(null);
      setNote(
        translate(lang, serverText ? "mic.noteAi" : "mic.noteBrowser"),
      );
    }
    setPhase("review");
  }, [lang]);

  /**
   * Runs one browser recognition session. Chrome stops continuous sessions on
   * its own (after silence, a network drop, or about a minute), so each run
   * uses a fresh instance and the ended session's words are kept before a
   * short-delayed restart. The live microphone track is shared with the
   * recorder so the recognizer hears audio from the first moment of recording.
   */
  const startRecognitionSession = useCallback(() => {
    if (!recognitionWantedRef.current) return;
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;

    let recognition: SpeechRecognitionLike;
    try {
      recognition = new Ctor();
    } catch {
      return;
    }

    let sessionFinal = "";
    let sessionInterim = "";
    // Try on-device recognition first in Chrome builds that support it.
    let usingLocal = false;
    if (!localDisabledRef.current && "processLocally" in recognition) {
      try {
        recognition.processLocally = true;
        usingLocal = true;
      } catch {
        usingLocal = false;
      }
    }

    const commitSession = () => {
      const heard = [sessionFinal, sessionInterim]
        .filter(Boolean)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      if (heard) {
        recognitionCommittedRef.current = [
          recognitionCommittedRef.current,
          heard,
        ]
          .filter(Boolean)
          .join(" ")
          .replace(/\s+/g, " ")
          .trim();
      }
      browserFinalRef.current = recognitionCommittedRef.current;
      browserInterimRef.current = "";
      setLiveFinal(recognitionCommittedRef.current);
      setLiveInterim("");
    };

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      if (recognitionRef.current !== recognition) return;
      let finalText = "";
      let interim = "";
      for (let index = 0; index < event.results.length; index += 1) {
        const result = event.results[index];
        const text = result?.[0]?.transcript?.trim() ?? "";
        if (!text) continue;
        if (result.isFinal) {
          finalText += (finalText ? " " : "") + text;
        } else {
          interim += (interim ? " " : "") + text;
        }
      }
      sessionFinal = finalText.trim();
      sessionInterim = interim.trim();
      recognitionRetriesRef.current = 0;
      const committed = [recognitionCommittedRef.current, sessionFinal]
        .filter(Boolean)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      browserFinalRef.current = committed;
      browserInterimRef.current = sessionInterim;
      setLiveFinal(committed);
      setLiveInterim(sessionInterim);
    };
    recognition.onerror = (event) => {
      const code = event?.error ?? "";
      if (usingLocal && code === "language-not-supported") {
        // No on-device language pack. Fall back to the browser speech service.
        localDisabledRef.current = true;
      } else if (FATAL_RECOGNITION_ERRORS.has(code)) {
        recognitionWantedRef.current = false;
      } else if (code === "network") {
        recognitionRetriesRef.current += 1;
        if (recognitionRetriesRef.current > MAX_NETWORK_RETRIES) {
          recognitionWantedRef.current = false;
        }
      }
      // Keep recording. The finished audio is still transcribed when possible.
    };
    recognition.onend = () => {
      if (recognitionRef.current !== recognition) return;
      recognition.onresult = null;
      recognition.onend = null;
      recognition.onerror = null;
      recognitionRef.current = null;
      commitSession();
      if (!recognitionWantedRef.current) return;
      const retries = recognitionRetriesRef.current;
      const delay = retries > 0 ? RESTART_DELAY_MS * (retries + 1) : RESTART_DELAY_MS;
      recognitionRestartTimerRef.current = window.setTimeout(() => {
        recognitionRestartTimerRef.current = null;
        startRecognitionRef.current();
      }, delay);
    };

    recognitionRef.current = recognition;
    const track = streamRef.current?.getAudioTracks()[0] ?? null;
    const startWith = (audioTrack: MediaStreamTrack | null): boolean => {
      try {
        if (audioTrack && audioTrack.readyState === "live") {
          recognition.start(audioTrack);
        } else {
          recognition.start();
        }
        return true;
      } catch {
        return false;
      }
    };
    let started = startWith(track);
    if (!started && usingLocal) {
      // On-device start failed. Disable it and use the browser speech service.
      usingLocal = false;
      localDisabledRef.current = true;
      try {
        recognition.processLocally = false;
      } catch {
        // Ignore browsers that do not allow the flag to change.
      }
      started = startWith(track);
    }
    if (!started) {
      try {
        recognition.start();
      } catch {
        if (recognitionRef.current === recognition) {
          recognitionRef.current = null;
        }
        // Live text is optional.
      }
    }
  }, []);

  useEffect(() => {
    startRecognitionRef.current = startRecognitionSession;
  }, [startRecognitionSession]);

  const startRecording = useCallback(async () => {
    if (startingRef.current || mediaRecorderRef.current) return;

    setError(null);
    setErrorKind(null);
    setNote(null);
    setTranscriptState("");
    setLiveFinal("");
    setLiveInterim("");
    setMeta(null);

    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
      setAudioUrl(null);
    }
    setAudioBlob(null);

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setError(translate(lang, "mic.unsupported"));
      setErrorKind("unsupported");
      return;
    }

    startingRef.current = true;
    const token = ++tokenRef.current;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      if (token !== tokenRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;

      const candidates = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/ogg;codecs=opus",
      ];
      const mimeType =
        candidates.find((type) => MediaRecorder.isTypeSupported(type)) ?? "";
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      browserFinalRef.current = "";
      browserInterimRef.current = "";
      recognitionCommittedRef.current = "";
      recognitionRetriesRef.current = 0;
      localDisabledRef.current = false;
      stoppingRef.current = false;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onerror = () => {
        if (token !== tokenRef.current) return;
        cleanupResources(false);
        setError(translate(lang, "mic.stoppedUnexpected"));
        setErrorKind("generic");
        setPhase("idle");
        setElapsed(0);
      };
      recorder.onstop = () => {
        void finalizeRecording(token, recorder.mimeType || mimeType || "audio/webm");
      };

      mediaRecorderRef.current = recorder;
      startedAtRef.current = Date.now();
      durationRef.current = 0;
      setElapsed(0);
      // No timeslice: current Chrome writes a seekable WebM with a duration.
      recorder.start();
      startingRef.current = false;
      setPhase("recording");
      recognitionWantedRef.current = true;
      startRecognitionSession();
    } catch (error) {
      const kind = await micErrorKind(error);
      if (token === tokenRef.current) {
        cleanupResources(false);
        setError(
          kind === "prompt"
            ? translate(lang, "mic.promptAsked")
            : micErrorMessage(error, lang),
        );
        setErrorKind(kind);
        setPhase("idle");
      }
    }
  }, [cleanupResources, finalizeRecording, lang, startRecognitionSession]);

  const finishRecording = useCallback((auto = false) => {
    const recorder = mediaRecorderRef.current;
    if (!recorder || recorder.state !== "recording" || stoppingRef.current) {
      return;
    }
    stoppingRef.current = true;
    const duration = Math.min(
      limitRef.current,
      Math.max(0.2, (Date.now() - startedAtRef.current) / 1000),
    );
    durationRef.current = duration;
    setElapsed(duration);
    if (auto) notifyTimerEnd();
    setPhase("transcribing");
    recognitionWantedRef.current = false;
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore recognition stop errors.
    }
    try {
      recorder.stop();
    } catch {
      // If stop fails, reset to idle instead of hanging.
      stoppingRef.current = false;
      setPhase("idle");
      setError(translate(lang, "mic.stopFailed"));
      setErrorKind("generic");
    }
  }, [lang]);

  // Hands-free mode: watch the microphone level and stop after a pause once
  // the candidate has spoken. The normal timer still stops long answers.
  useEffect(() => {
    if (!handsFree || phase !== "recording") return;
    const stream = streamRef.current;
    if (!stream || typeof window === "undefined") return;
    const AudioCtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtor) return;
    let context: AudioContext;
    let source: MediaStreamAudioSourceNode;
    let analyser: AnalyserNode;
    try {
      context = new AudioCtor();
      source = context.createMediaStreamSource(stream);
      analyser = context.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
    } catch {
      return;
    }
    void context.resume?.().catch(() => {});
    const samples = new Float32Array(analyser.fftSize);
    const detector = createSilenceDetector({
      speechThreshold: SILENCE_THRESHOLD_RMS,
      speechStartMs: SPEECH_START_MS,
      silenceStopMs: SILENCE_STOP_MS,
      noSpeechMs: NO_SPEECH_STOP_MS,
    });
    let running = false;
    const interval = window.setInterval(() => {
      if (!running) {
        // If the audio graph cannot start, keep the fixed timer as the only stop.
        if (context.state !== "running") return;
        running = true;
      }
      analyser.getFloatTimeDomainData(samples);
      const elapsedMs = Date.now() - startedAtRef.current;
      if (detector.push(rmsFromSamples(samples), elapsedMs) === "stop") {
        finishRecording(false);
      }
    }, SILENCE_POLL_MS);
    return () => {
      window.clearInterval(interval);
      try {
        source.disconnect();
      } catch {
        // The source may already be disconnected.
      }
      void context.close().catch(() => {});
    };
  }, [handsFree, phase, finishRecording]);

  useEffect(() => {
    if (phase !== "recording") return;
    const interval = window.setInterval(() => {
      const next = (Date.now() - startedAtRef.current) / 1000;
      setElapsed(Math.min(limitRef.current, next));
      if (next >= limitRef.current) {
        finishRecording(true);
      }
    }, 100);
    return () => window.clearInterval(interval);
  }, [phase, finishRecording]);

  /** Asks for microphone permission early, so hands-free starts without a prompt. */
  const warmUpMicrophone = useCallback(async (): Promise<boolean> => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      return false;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      stream.getTracks().forEach((track) => track.stop());
      return true;
    } catch {
      // startRecording shows the real microphone error when it runs.
      return false;
    }
  }, []);

  const abortRecording = useCallback(() => {
    cleanupResources(false);
    setPhase("idle");
    setElapsed(0);
    setLiveFinal("");
    setLiveInterim("");
    setError(null);
    setErrorKind(null);
    setNote(null);
    setAudioBlob(null);
  }, [cleanupResources]);

  return {
    phase,
    elapsed,
    transcript,
    setTranscript,
    liveFinal,
    liveInterim,
    error,
    errorKind,
    note,
    audioUrl,
    audioBlob,
    meta,
    browserSpeechSupported,
    startRecording,
    warmUpMicrophone,
    stopRecording: () => finishRecording(false),
    abortRecording,
    reset,
  };
}
