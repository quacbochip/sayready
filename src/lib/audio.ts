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
