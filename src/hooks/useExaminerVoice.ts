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
 * Reads a question aloud. It plays the pre-made MP3 file through a short-lived
 * signed link when it can, and falls back to the browser speech synthesizer
 * on any failure.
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
  }, []);

  const speakWithBrowser = useCallback(
    (question: Question) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setSpeaking(false);
        return;
      }
      const synth = window.speechSynthesis;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      synth.cancel();

      const utterance = new SpeechSynthesisUtterance(examinerText(question));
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
        }
      };
      utterance.onerror = () => {
        if (utteranceRef.current === utterance) {
          utteranceRef.current = null;
          setSpeaking(false);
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
    [pickVoice],
  );

  const playMp3 = useCallback(
    (question: Question, url: string) => {
      const audio = new Audio(url);
      audio.preload = "auto";
      let fellBack = false;
      const fallback = () => {
        if (fellBack || audioRef.current !== audio) return;
        fellBack = true;
        audioRef.current = null;
        speakWithBrowser(question);
      };
      audio.onended = () => {
        if (audioRef.current !== audio) return;
        audioRef.current = null;
        setSpeaking(false);
      };
      audio.onerror = fallback;
      audioRef.current = audio;
      setSpeaking(true);
      void audio.play().catch(fallback);
    },
    [speakWithBrowser],
  );

  // Fetches a signed audio link ahead of time, so a later tap can start the
  // MP3 at once (phone browsers only allow sound inside a tap).
  const prefetch = useCallback((question: Question) => {
    if (typeof window === "undefined") return;
    const text = examinerText(question);
    if (!text.trim()) return;
    void fetchSignedAudioUrl("questions", questionAudioKey(text));
  }, []);

  const speak = useCallback(
    (question: Question) => {
      if (typeof window === "undefined") return;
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

      const text = examinerText(question);
      if (!text.trim() || typeof Audio === "undefined") {
        speakWithBrowser(question);
        return;
      }

      const key = questionAudioKey(text);
      const ready = cachedSignedAudioUrl("questions", key);
      if (ready) {
        playMp3(question, ready);
        return;
      }

      setSpeaking(true);
      void fetchSignedAudioUrl("questions", key).then((url) => {
        if (token !== playTokenRef.current) return;
        if (url) {
          playMp3(question, url);
          return;
        }
        setSpeaking(false);
        speakWithBrowser(question);
      });
    },
    [playMp3, speakWithBrowser],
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
    };
  }, []);

  return { supported, speaking, speak, stop, prefetch };
}
