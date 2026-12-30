"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import {
  cachedSignedAudioUrl,
  fetchSignedAudioUrl,
} from "@/lib/audio-client";
import { examinerText } from "@/lib/examiner-text";
import { speechWatchdogMs } from "@/lib/test-machine";
import { questionAudioKey } from "@/lib/question-audio";
import type { Question } from "@/lib/questions";

export { examinerText };

const PREFERRED_VOICES = [
  /Google UK English Female/i,
  /Google UK English Male/i,
  /Microsoft (Sonia|Libby|Ryan)/i,
  /Daniel/i,
  /Samantha/i,
];

const SPEECH_START_DELAY_MS = 60;
const AUDIO_READY_MARGIN_MS = 3000;

function subscribeToNothing(): () => void {
  return () => {};
}

function getSpeechSupported(): boolean {
  if (typeof window === "undefined") return false;
  const hasSynth =
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined";
  return hasSynth || typeof Audio !== "undefined";
}

function getServerSpeechSupported(): boolean {
  return false;
}

/**
 * Reads examiner text aloud. It plays the pre-made MP3 file through a
 * short-lived signed link when it can, and falls back to the browser speech
 * synthesizer on any failure. Every read resolves when the sound ends, is
 * stopped, or reaches its watchdog time, so the test can never wait forever.
 */
export function useExaminerVoice() {
  const supported = useSyncExternalStore(
    subscribeToNothing,
    getSpeechSupported,
    getServerSpeechSupported,
  );
  const [speaking, setSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const timerRef = useRef<number | null>(null);
  const watchdogRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playTokenRef = useRef(0);
  const finishRef = useRef<(() => void) | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const clearWatchdog = useCallback(() => {
    if (watchdogRef.current !== null) {
      window.clearTimeout(watchdogRef.current);
      watchdogRef.current = null;
    }
  }, []);

  const finish = useCallback(() => {
    const resolve = finishRef.current;
    finishRef.current = null;
    resolve?.();
  }, []);

  const pickVoice = useCallback((): SpeechSynthesisVoice | null => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return null;
    }
    const voices = window.speechSynthesis
      .getVoices()
      .filter((voice) => voice.lang.toLowerCase().startsWith("en"));
    if (voices.length === 0) return null;
    for (const pattern of PREFERRED_VOICES) {
      const match = voices.find((voice) => pattern.test(voice.name));
      if (match) return match;
    }
    return (
      voices.find((voice) => /en-GB/i.test(voice.lang)) ??
      voices.find((voice) => /en-US/i.test(voice.lang)) ??
      voices[0]
    );
  }, []);

  useEffect(() => {
    if (!supported) return;
    if (!("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    voiceRef.current = pickVoice();
    const onVoicesChanged = () => {
      voiceRef.current = pickVoice();
    };
    synth.addEventListener?.("voiceschanged", onVoicesChanged);
    return () => synth.removeEventListener?.("voiceschanged", onVoicesChanged);
  }, [supported, pickVoice]);

  /** Clears every pending timer, sound and promise without resolving twice. */
  const cleanup = useCallback(() => {
    playTokenRef.current += 1;
    clearTimer();
    clearWatchdog();
    const audio = audioRef.current;
    if (audio) {
      audio.onended = null;
      audio.onerror = null;
      audio.onloadedmetadata = null;
      audio.ondurationchange = null;
      audio.pause();
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Speech cancel is best-effort only.
      }
    }
    utteranceRef.current = null;
    setSpeaking(false);
    finish();
  }, [clearTimer, clearWatchdog, finish]);

  const stop = useCallback(() => {
    cleanup();
  }, [cleanup]);

  /** Ends the current read when the token is still the active one. */
  const complete = useCallback(
    (token: number) => {
      if (token !== playTokenRef.current) return;
      clearWatchdog();
      const audio = audioRef.current;
      if (audio) {
        audio.onended = null;
        audio.onerror = null;
        audio.onloadedmetadata = null;
        audio.ondurationchange = null;
        audioRef.current = null;
      }
      utteranceRef.current = null;
      setSpeaking(false);
      finish();
    },
    [clearWatchdog, finish],
  );

  /** Watchdog: finish the read even when no ended event ever arrives. */
  const armWatchdog = useCallback(
    (token: number, ms: number) => {
      clearWatchdog();
      watchdogRef.current = window.setTimeout(() => {
        watchdogRef.current = null;
        if (token !== playTokenRef.current) return;
        cleanup();
      }, ms);
    },
    [clearWatchdog, cleanup],
  );

  const speakWithBrowser = useCallback(
    (text: string, token: number) => {
      if (
        typeof window === "undefined" ||
        !("speechSynthesis" in window) ||
        typeof SpeechSynthesisUtterance === "undefined"
      ) {
        complete(token);
        return;
      }
      const synth = window.speechSynthesis;
      clearTimer();
      try {
        synth.cancel();
      } catch {
        // Ignore a synth that is already idle.
      }
      const utterance = new SpeechSynthesisUtterance(text);
      const voice = voiceRef.current ?? pickVoice();
      voiceRef.current = voice;
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      } else {
        utterance.lang = "en-GB";
      }
      utterance.rate = 0.95;
      utterance.pitch = 1;
      utteranceRef.current = utterance;
      setSpeaking(true);
      armWatchdog(token, speechWatchdogMs(text));
      utterance.onend = () => complete(token);
      utterance.onerror = () => complete(token);
      // Chrome needs a short pause after cancel() before the next utterance.
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        if (token !== playTokenRef.current) return;
        try {
          synth.speak(utterance);
        } catch {
          complete(token);
        }
      }, SPEECH_START_DELAY_MS);
    },
    [armWatchdog, clearTimer, complete, pickVoice],
  );

  const playMp3 = useCallback(
    (text: string, url: string, token: number) => {
      const audio = new Audio(url);
      audio.preload = "auto";
      let fellBack = false;
      const fallback = () => {
        if (fellBack || audioRef.current !== audio) return;
        fellBack = true;
        audioRef.current = null;
        if (token !== playTokenRef.current) return;
        speakWithBrowser(text, token);
      };
      const useDuration = () => {
        if (token !== playTokenRef.current) return;
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          armWatchdog(token, audio.duration * 1000 + AUDIO_READY_MARGIN_MS);
        }
      };
      audio.onloadedmetadata = useDuration;
      audio.ondurationchange = useDuration;
      audio.onended = () => complete(token);
      audio.onerror = fallback;
      audioRef.current = audio;
      setSpeaking(true);
      armWatchdog(token, speechWatchdogMs(text));
      void audio.play().catch(fallback);
    },
    [armWatchdog, complete, speakWithBrowser],
  );

  // Fetches a signed audio link ahead of time, so a later tap can start the
  // MP3 at once (phone browsers only allow sound inside a tap).
  const prefetchText = useCallback((rawText: string) => {
    if (typeof window === "undefined") return;
    const text = rawText.trim();
    if (!text) return;
    void fetchSignedAudioUrl("questions", questionAudioKey(text));
  }, []);

  const prefetch = useCallback(
    (question: Question) => {
      prefetchText(examinerText(question));
    },
    [prefetchText],
  );

  const say = useCallback(
    (rawText: string): Promise<void> => {
      if (typeof window === "undefined") return Promise.resolve();
      const text = rawText.trim();
      if (!text) return Promise.resolve();
      cleanup();
      const token = playTokenRef.current;
      const done = new Promise<void>((resolve) => {
        finishRef.current = resolve;
      });

      if (typeof Audio === "undefined") {
        speakWithBrowser(text, token);
        return done;
      }

      const key = questionAudioKey(text);
      const ready = cachedSignedAudioUrl("questions", key);
      armWatchdog(token, speechWatchdogMs(text));
      if (ready) {
        playMp3(text, ready, token);
        return done;
      }

      setSpeaking(true);
      void fetchSignedAudioUrl("questions", key).then((url) => {
        if (token !== playTokenRef.current) return;
        if (url) {
          playMp3(text, url, token);
          return;
        }
        speakWithBrowser(text, token);
      });
      return done;
    },
    [armWatchdog, cleanup, playMp3, speakWithBrowser],
  );

  const speak = useCallback(
    (question: Question) => say(examinerText(question)),
    [say],
  );

  useEffect(() => {
    return () => {
      playTokenRef.current += 1;
      clearTimer();
      clearWatchdog();
      const audio = audioRef.current;
      if (audio) {
        audio.onended = null;
        audio.onerror = null;
        audio.onloadedmetadata = null;
        audio.ondurationchange = null;
        audio.pause();
        audioRef.current = null;
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore cleanup errors.
        }
      }
      finishRef.current = null;
    };
  }, [clearTimer, clearWatchdog]);

  return { supported, speaking, speak, say, stop, prefetch, prefetchText };
}
