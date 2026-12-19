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

/** Gives a gentle sound and a light vibration when a timer runs out. Never throws. */
export function notifyTimerEnd(): void {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(120);
    }
  } catch {
    // Vibration can be blocked; the screen still moves on.
  }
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
    oscillator.frequency.value = 660;
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, context.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.25);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.26);
    window.setTimeout(() => {
      void context.close().catch(() => {});
    }, 500);
  } catch {
    // Sound is optional.
  }
}
