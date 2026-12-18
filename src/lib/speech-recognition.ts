/** Minimal SpeechRecognition shapes used by the answer recorder hook. */
export interface SpeechAlternativeLike {
  transcript?: string;
}

/** Minimal speech recognition result entry. */
export interface SpeechResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechAlternativeLike | undefined;
}

/** Minimal speech recognition event payload. */
export interface SpeechEventLike {
  results: {
    length: number;
    [index: number]: SpeechResultLike;
  };
}

/** Minimal SpeechRecognition error event payload. */
export interface SpeechErrorEventLike {
  error?: string;
  message?: string;
}

/** Minimal SpeechRecognition instance contract. */
export interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  /** Chrome on-device recognition flag. Not present in all browsers. */
  processLocally?: boolean;
  onresult: ((event: SpeechEventLike) => void) | null;
  onerror: ((event: SpeechErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: (audioTrack?: MediaStreamTrack) => void;
  stop: () => void;
  abort: () => void;
}

/** Constructor shape for the browser SpeechRecognition API. */
export type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

/**
 * Returns the browser SpeechRecognition constructor when it is available.
 */
export function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const candidate = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return (
    candidate.SpeechRecognition ?? candidate.webkitSpeechRecognition ?? null
  );
}

/** Returns true when this browser supports live speech recognition. */
export function isBrowserSpeechSupported(): boolean {
  return Boolean(getSpeechRecognitionCtor());
}
