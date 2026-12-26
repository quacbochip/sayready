"use client";

import type { Question } from "@/lib/questions";
import { countWords } from "@/lib/report-utils";

import { CuePanel } from "./CuePanel";
import { PrepPanel } from "./PrepPanel";
import { ReadyPanel } from "./ReadyPanel";
import { RecordingPanel } from "./RecordingPanel";
import { ReviewPanel } from "./ReviewPanel";
import { TranscribingPanel } from "./TranscribingPanel";
import { TypedAnswerPanel } from "./TypedAnswerPanel";
import type { AnswerRecorderState, TestStep } from "./types";

export interface AnswerAreaProps {
  question: Question;
  step: TestStep;
  recorder: AnswerRecorderState;
  /** True when recording starts and stops by itself. */
  handsFree: boolean;
  isLastQuestion: boolean;
  notes: string;
  prepRemaining: number;
  typedText: string;
  typedError: string | null;
  answerError: string | null;
  onNotesChange: (value: string) => void;
  onStartPrep: () => void;
  onBackToSpeaking: () => void;
  onBeginTyped: () => void;
  onTypedTextChange: (value: string) => void;
  onTranscriptChange: (value: string) => void;
  onSaveTyped: () => void;
  onSaveReview: () => void;
  onRerecord: () => void;
  onStartRecording: () => void;
}

/** Picks and wires the correct answer panel for the current recorder and step state. */
export function AnswerArea({
  question,
  step,
  recorder,
  handsFree,
  isLastQuestion,
  notes,
  prepRemaining,
  typedText,
  typedError,
  answerError,
  onNotesChange,
  onStartPrep,
  onBackToSpeaking,
  onBeginTyped,
  onTypedTextChange,
  onTranscriptChange,
  onSaveTyped,
  onSaveReview,
  onRerecord,
  onStartRecording,
}: AnswerAreaProps) {
  if (recorder.phase === "recording") {
    return (
      <RecordingPanel
        elapsed={recorder.elapsed}
        answerSeconds={question.answerSeconds}
        liveFinal={recorder.liveFinal}
        liveInterim={recorder.liveInterim}
        browserSpeechSupported={recorder.browserSpeechSupported}
        handsFree={handsFree}
        onStop={recorder.stopRecording}
        onSwitchToTyped={onBeginTyped}
      />
    );
  }

  if (recorder.phase === "transcribing") {
    return <TranscribingPanel />;
  }

  if (recorder.phase === "review") {
    return (
      <ReviewPanel
        audioUrl={recorder.audioUrl}
        error={recorder.error}
        transcript={recorder.transcript}
        onTranscriptChange={onTranscriptChange}
        wordCount={countWords(recorder.transcript)}
        durationSec={recorder.meta?.durationSec ?? recorder.elapsed}
        note={recorder.note}
        answerError={answerError}
        handsFree={handsFree}
        isLastQuestion={isLastQuestion}
        onSave={onSaveReview}
        onRerecord={onRerecord}
        onSwitchToTyped={onBeginTyped}
      />
    );
  }

  if (step === "typed") {
    return (
      <TypedAnswerPanel
        text={typedText}
        onChange={onTypedTextChange}
        error={typedError}
        isLastQuestion={isLastQuestion}
        onSave={onSaveTyped}
        onBackToSpeaking={onBackToSpeaking}
      />
    );
  }

  if (step === "cue" && question.part === 2) {
    return (
      <CuePanel
        notes={notes}
        onNotesChange={onNotesChange}
        onStartPrep={onStartPrep}
        onSkipPrep={onBackToSpeaking}
        onBeginTyped={onBeginTyped}
        handsFree={handsFree}
      />
    );
  }

  if (step === "prep") {
    return (
      <PrepPanel
        notes={notes}
        onNotesChange={onNotesChange}
        prepRemaining={prepRemaining}
        prepSeconds={question.prepSeconds}
        onReady={onBackToSpeaking}
        onBeginTyped={onBeginTyped}
        handsFree={handsFree}
      />
    );
  }

  return (
    <ReadyPanel
      part={question.part}
      answerSeconds={question.answerSeconds}
      error={recorder.error}
      onStart={onStartRecording}
      onBeginTyped={onBeginTyped}
      handsFree={handsFree}
    />
  );
}
