"use client";

import type { ReactElement } from "react";
import { Play, Square } from "lucide-react";

import { useSampleVoice } from "@/hooks/useSampleVoice";
import { guideAudioPath } from "@/lib/question-audio";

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
  if (!voice.supported) return null;
  const playing = voice.activeKey === id;

  return (
    <button
      type="button"
      onClick={() =>
        playing
          ? voice.stop()
          : voice.play(id, question, answer, guideAudioPath(question, answer))
      }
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
