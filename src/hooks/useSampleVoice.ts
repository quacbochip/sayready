"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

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
 * then the sample answer in a higher second voice.
 */
export function useSampleVoice() {
  const supported = useSyncExternalStore(
    subscribeToNothing,
    getSpeechSupported,
    getServerSpeechSupported,
  );
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const tokenRef = useRef(0);

  const stop = useCallback(() => {
    tokenRef.current += 1;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setActiveKey(null);
  }, []);

  const play = useCallback(
    (key: string, question: string, answer: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        return;
      }
      const synth = window.speechSynthesis;
      tokenRef.current += 1;
      const token = tokenRef.current;
      synth.cancel();
      const voices = pickVoices();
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
        answer
          ? speak(answer, voices.answer, ANSWER_RATE, ANSWER_PITCH, () =>
              setActiveKey(null),
            )
          : setActiveKey(null);
      // Chrome needs a short pause after cancel(), and a pause between voices.
      window.setTimeout(
        () =>
          speak(
            question,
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

  useEffect(() => {
    return () => {
      tokenRef.current += 1;
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return { supported, activeKey, play, stop };
}
