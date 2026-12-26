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
 * synthesizer on any failure. Each read resolves when the sound ends or is
 * stopped, so the hands-free flow can wait for it.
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
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playTokenRef = useRef(0);
  const finishRef = useRef<(() => void) | null>(null);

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

  const stop = useCallback(() => {
    playTokenRef.current += 1;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const audio = audioRef.current;
    if (audio) {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    utteranceRef.current = null;
    setSpeaking(false);
    finish();
  }, [finish]);

  const speakWithBrowser = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setSpeaking(false);
        finish();
        return;
      }
      const synth = window.speechSynthesis;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      synth.cancel();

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
      utterance.onend = () => {
        if (utteranceRef.current === utterance) {
          utteranceRef.current = null;
          setSpeaking(false);
          finish();
        }
      };
      utterance.onerror = () => {
        if (utteranceRef.current === utterance) {
          utteranceRef.current = null;
          setSpeaking(false);
          finish();
        }
      };

      utteranceRef.current = utterance;
      setSpeaking(true);
      // Chrome needs a short pause after cancel() before the next utterance.
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        synth.speak(utterance);
      }, 60);
    },
    [pickVoice, finish],
  );

  const playMp3 = useCallback(
    (text: string, url: string) => {
      const audio = new Audio(url);
      audio.preload = "auto";
      let fellBack = false;
      const fallback = () => {
        if (fellBack || audioRef.current !== audio) return;
        fellBack = true;
        audioRef.current = null;
        speakWithBrowser(text);
      };
      audio.onended = () => {
        if (audioRef.current !== audio) return;
        audioRef.current = null;
        setSpeaking(false);
        finish();
      };
      audio.onerror = fallback;
      audioRef.current = audio;
      setSpeaking(true);
      void audio.play().catch(fallback);
    },
    [speakWithBrowser, finish],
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
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      const previousAudio = audioRef.current;
      if (previousAudio) {
        previousAudio.onended = null;
        previousAudio.onerror = null;
        previousAudio.pause();
        audioRef.current = null;
      }
      playTokenRef.current += 1;
      const token = playTokenRef.current;
      finish();
      if (!text) return Promise.resolve();

      const done = new Promise<void>((resolve) => {
        finishRef.current = resolve;
      });

      if (typeof Audio === "undefined") {
        speakWithBrowser(text);
        return done;
      }

      const key = questionAudioKey(text);
      const ready = cachedSignedAudioUrl("questions", key);
      setSpeaking(true);
      if (ready) {
        playMp3(text, ready);
        return done;
      }

      void fetchSignedAudioUrl("questions", key).then((url) => {
        if (token !== playTokenRef.current) return;
        if (url) {
          playMp3(text, url);
          return;
        }
        speakWithBrowser(text);
      });
      return done;
    },
    [finish, playMp3, speakWithBrowser],
  );

  const speak = useCallback(
    (question: Question) => say(examinerText(question)),
    [say],
  );

  useEffect(() => {
    return () => {
      playTokenRef.current += 1;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      const audio = audioRef.current;
      if (audio) {
        audio.onended = null;
        audio.onerror = null;
        audio.pause();
        audioRef.current = null;
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      finishRef.current = null;
    };
  }, []);

  return { supported, speaking, speak, say, stop, prefetch, prefetchText };
}
