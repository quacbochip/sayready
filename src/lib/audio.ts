/** Returns a file extension for a recorded audio MIME type. */
export function audioExtensionForMimeType(mimeType: string): string {
  if (mimeType.includes("mp4")) return "mp4";
  if (mimeType.includes("ogg")) return "ogg";
  if (mimeType.includes("wav")) return "wav";
  return "webm";
}

/**
 * Maps a microphone or recorder error to a short user-facing message.
 */
export function getMicrophoneErrorMessage(error: unknown): string {
  const name = (error as { name?: string } | null)?.name;
  if (name === "NotAllowedError" || name === "SecurityError") {
    return "Microphone access is blocked. Allow microphone access in your browser, or type your answer instead.";
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return "No microphone was found. Connect one, or type your answer instead.";
  }
  if (name === "NotReadableError") {
    return "Your microphone is busy in another app. Close that app and try again, or type your answer instead.";
  }
  return "We could not start the microphone. Check your device settings, or type your answer instead.";
}

/** Plays a short, quiet tone. Never throws. */
function beep(frequency: number, durationMs: number, volume = 0.06): void {
  try {
    const AudioCtor =
      typeof window !== "undefined"
        ? window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext
        : undefined;
    if (!AudioCtor) return;
    const context = new AudioCtor();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(volume, context.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      context.currentTime + durationMs / 1000,
    );
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + durationMs / 1000 + 0.02);
    window.setTimeout(() => {
      void context.close().catch(() => {});
    }, durationMs + 300);
  } catch {
    // Sound is optional.
  }
}

/** Gives a gentle sound and a light vibration when a timer runs out. Never throws. */
export function notifyTimerEnd(): void {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(120);
    }
  } catch {
    // Vibration can be blocked; the screen still moves on.
  }
  beep(660, 260, 0.08);
}

/** Short cue before recording starts by itself. */
export function notifyTurnStart(): void {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(40);
    }
  } catch {
    // Vibration is optional.
  }
  beep(520, 110, 0.05);
}

/** Gentle cue when the soft answer limit is reached. */
export function notifyWrapUp(): void {
  beep(440, 180, 0.05);
}
