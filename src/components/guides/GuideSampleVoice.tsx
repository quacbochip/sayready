"use client";

import { useEffect, useRef, type ReactElement } from "react";
import { Play, Square } from "lucide-react";

import { useSampleVoice } from "@/hooks/useSampleVoice";
import {
  cachedSignedAudioUrl,
  fetchSignedAudioUrl,
} from "@/lib/audio-client";
import { guideAudioKey } from "@/lib/question-audio";

interface GuideSampleVoiceProps {
  /** Unique id of the sample on this page. */
  id: string;
  /** Question or cue card text read by the first voice. */
  question: string;
  /** Sample answer text read by the second voice. */
  answer: string;
}

/**
 * Plays a guide example as a two-voice conversation: the question in a lower
 * voice, then the sample answer in a higher voice.
 */
export function GuideSampleVoice({
  id,
  question,
  answer,
}: GuideSampleVoiceProps): ReactElement | null {
  const voice = useSampleVoice();
  const key = guideAudioKey(question, answer);
  const pendingRef = useRef(false);
  const mountedRef = useRef(true);

  // Ask for the short-lived signed MP3 link when the button appears, so a
  // tap can start the MP3 at once (phone browsers only allow sound in a tap).
  useEffect(() => {
    mountedRef.current = true;
    void fetchSignedAudioUrl("guides", key);
    return () => {
      mountedRef.current = false;
    };
  }, [key]);

  if (!voice.supported) return null;
  const playing = voice.activeKey === id;

  const handleClick = () => {
    if (playing) {
      voice.stop();
      return;
    }
    const ready = cachedSignedAudioUrl("guides", key);
    if (ready) {
      voice.play(id, question, answer, ready);
      return;
    }
    if (pendingRef.current) return;
    pendingRef.current = true;
    void fetchSignedAudioUrl("guides", key).then((url) => {
      pendingRef.current = false;
      if (!mountedRef.current) return;
      voice.play(id, question, answer, url ?? undefined);
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      title="Giọng giám khảo đọc câu hỏi, giọng thứ hai đọc câu trả lời."
      className="mt-3 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-paper transition-colors hover:bg-ink-2"
    >
      {playing ? (
        <Square size={13} aria-hidden />
      ) : (
        <Play size={14} aria-hidden />
      )}
      {playing ? "Dừng hội thoại" : "Nghe hội thoại"}
    </button>
  );
}
