"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { speechText } from "@/lib/speech-text";

const PREFERRED_VOICES = [
  /Google UK English Female/i,
  /Google UK English Male/i,
  /Microsoft (Sonia|Libby|Ryan|Guy|Aria|Jenny)/i,
  /Daniel/i,
  /Samantha/i,
  /Alex/i,
  /Karen/i,
  /Moira/i,
  /Tessa/i,
];

// Two different tones: the examiner reads the question lower and slower.
const EXAMINER_RATE = 0.95;
const EXAMINER_PITCH = 0.85;
const ANSWER_RATE = 1;
const ANSWER_PITCH = 1.2;

function subscribeToNothing(): () => void {
  return () => {};
}

function getSpeechSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined"
  );
}

function getServerSpeechSupported(): boolean {
  return false;
}

/** Picks two English voices so the question and the answer sound different. */
function pickVoices(): {
  examiner: SpeechSynthesisVoice | null;
  answer: SpeechSynthesisVoice | null;
} {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return { examiner: null, answer: null };
  }
  const voices = window.speechSynthesis
    .getVoices()
    .filter((voice) => voice.lang.toLowerCase().startsWith("en"));
  if (voices.length === 0) return { examiner: null, answer: null };
  let examiner = voices[0];
  for (const pattern of PREFERRED_VOICES) {
    const match = voices.find((voice) => pattern.test(voice.name));
    if (match) {
      examiner = match;
      break;
    }
  }
  const answer = voices.find((voice) => voice !== examiner) ?? examiner;
  return { examiner, answer };
}

/**
 * Plays a two-voice conversation: the question in a lower examiner voice,
 * then the sample answer in a higher second voice. When a static MP3 URL is
 * given it plays that file first, and falls back to browser speech on error.
 */
export function useSampleVoice() {
  const supported = useSyncExternalStore(
    subscribeToNothing,
    getSpeechSupported,
    getServerSpeechSupported,
  );
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const tokenRef = useRef(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const clearAudio = useCallback(() => {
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
  }, []);

  const stop = useCallback(() => {
    tokenRef.current += 1;
    clearAudio();
    setActiveKey(null);
  }, [clearAudio]);

  const speakConversation = useCallback(
    (token: number, key: string, question: string, answer: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setActiveKey(null);
        return;
      }
      const synth = window.speechSynthesis;
      synth.cancel();
      const voices = pickVoices();
      const spokenQuestion = speechText(question);
      const spokenAnswer = speechText(answer);
      setActiveKey(key);

      const speak = (
        text: string,
        voice: SpeechSynthesisVoice | null,
        rate: number,
        pitch: number,
        next: () => void,
      ) => {
        if (token !== tokenRef.current) return;
        const utterance = new SpeechSynthesisUtterance(text);
        if (voice) {
          utterance.voice = voice;
          utterance.lang = voice.lang;
        } else {
          utterance.lang = "en-GB";
        }
        utterance.rate = rate;
        utterance.pitch = pitch;
        utterance.onend = () => {
          if (token === tokenRef.current) next();
        };
        utterance.onerror = () => {
          if (token === tokenRef.current) setActiveKey(null);
        };
        synth.speak(utterance);
      };

      const speakAnswer = () =>
        spokenAnswer
          ? speak(spokenAnswer, voices.answer, ANSWER_RATE, ANSWER_PITCH, () =>
              setActiveKey(null),
            )
          : setActiveKey(null);
      // Chrome needs a short pause after cancel(), and a pause between voices.
      window.setTimeout(
        () =>
          speak(
            spokenQuestion,
            voices.examiner,
            EXAMINER_RATE,
            EXAMINER_PITCH,
            () => window.setTimeout(speakAnswer, 350),
          ),
        80,
      );
    },
    [],
  );

  const play = useCallback(
    (key: string, question: string, answer: string, audioUrl?: string) => {
      if (typeof window === "undefined") return;
      tokenRef.current += 1;
      const token = tokenRef.current;
      clearAudio();

      if (audioUrl && typeof Audio !== "undefined") {
        const audio = new Audio(audioUrl);
        audio.preload = "auto";
        let fellBack = false;
        const fallback = () => {
          if (fellBack || token !== tokenRef.current) return;
          fellBack = true;
          if (audioRef.current === audio) audioRef.current = null;
          speakConversation(token, key, question, answer);
        };
        audio.onended = () => {
          if (token !== tokenRef.current) return;
          if (audioRef.current === audio) audioRef.current = null;
          setActiveKey(null);
        };
        audio.onerror = fallback;
        audioRef.current = audio;
        setActiveKey(key);
        void audio.play().catch(fallback);
        return;
      }

      speakConversation(token, key, question, answer);
    },
    [clearAudio, speakConversation],
  );

  useEffect(() => {
    return () => {
      tokenRef.current += 1;
      clearAudio();
    };
  }, [clearAudio]);

  return { supported, activeKey, play, stop };
}
