import "server-only";

import { randomUUID } from "node:crypto";

import { presignS3ObjectUrl, s3Config } from "@/lib/s3-audio";
import {
  teacherAudioMime,
  teacherAudioObjectKey,
  type TeacherAudioMime,
} from "@/lib/teacher/validation";

/** True when a private bucket is configured for teacher recordings. */
export function teacherStorageReady(): boolean {
  return s3Config() !== null;
}

/** Uploads one recorded answer to the private bucket. Returns null on failure. */
export async function putTeacherAudio(input: {
  clientId: string;
  mimeValue: string;
  bytes: ArrayBuffer;
}): Promise<{ key: string; mime: TeacherAudioMime; sizeBytes: number } | null> {
  const config = s3Config();
  if (!config) return null;
  const mime = teacherAudioMime(input.mimeValue);
  if (!mime) return null;
  const key = teacherAudioObjectKey(input.clientId, randomUUID(), mime);
  const url = presignS3ObjectUrl({
    config,
    objectKey: key,
    method: "PUT",
    expiresIn: 120,
  });
  try {
    const response = await fetch(url, {
      method: "PUT",
      body: input.bytes,
      headers: { "Content-Type": mime },
    });
    if (!response.ok) {
      console.error(`Teacher audio upload failed: HTTP ${response.status}`);
      return null;
    }
  } catch (error) {
    console.error(
      "Teacher audio upload failed.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return null;
  }
  return { key, mime, sizeBytes: input.bytes.byteLength };
}

/** Builds a short-lived playback link for one teacher recording. */
export function teacherAudioSignedUrl(
  key: string,
  expiresIn = 120,
): string | null {
  const config = s3Config();
  if (!config) return null;
  return presignS3ObjectUrl({
    config,
    objectKey: key,
    method: "GET",
    expiresIn,
  });
}

/** Deletes one teacher recording. Missing objects count as deleted. */
export async function deleteTeacherAudioObject(key: string): Promise<boolean> {
  const config = s3Config();
  if (!config) return false;
  const url = presignS3ObjectUrl({
    config,
    objectKey: key,
    method: "DELETE",
    expiresIn: 60,
  });
  try {
    const response = await fetch(url, { method: "DELETE" });
    return response.ok || response.status === 404;
  } catch (error) {
    console.error(
      "Teacher audio delete failed.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return false;
  }
}
