"""Make MP3 files for guide conversations with Kokoro-82M (kokoro-onnx).

Input is a JSON list of {"key": "...", "question": "...", "answer": "..."}.
The question is read by the examiner voice, then a short pause, then the
answer in the candidate voice. Each item becomes <out>/<key>.mp3.
"""

import argparse
import json
import subprocess
import sys
import tempfile
import time
import wave
from pathlib import Path

import numpy as np
from kokoro_onnx import Kokoro

PAUSE_SECONDS = 0.35


def make_mp3(audio, rate: int, out_path: Path, bitrate: str) -> None:
    pcm = np.clip(audio * 32767, -32768, 32767).astype("<i2")
    with tempfile.TemporaryDirectory() as tmp:
        wav_path = Path(tmp) / "guide.wav"
        with wave.open(str(wav_path), "wb") as handle:
            handle.setnchannels(1)
            handle.setsampwidth(2)
            handle.setframerate(rate)
            handle.writeframes(pcm.tobytes())
        subprocess.run(
            [
                "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
                "-i", str(wav_path),
                "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
                "-codec:a", "libmp3lame", "-b:a", bitrate,
                "-ac", "1", "-ar", str(rate),
                str(out_path),
            ],
            check=True,
        )


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True, help="JSON file with guide items")
    parser.add_argument("--out", required=True, help="Output folder for MP3 files")
    parser.add_argument("--model-dir", required=True, help="Folder with model and voices")
    parser.add_argument("--question-voice", default="bm_george")
    parser.add_argument("--answer-voice", default="bf_emma")
    parser.add_argument("--speed", type=float, default=0.95)
    parser.add_argument("--bitrate", default="48k")
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()

    model_dir = Path(args.model_dir)
    model_path = model_dir / "kokoro-v1.0.onnx"
    voices_path = model_dir / "voices-v1.0.bin"
    if not model_path.is_file() or not voices_path.is_file():
        print(f"Kokoro model files are missing in {model_dir}.", file=sys.stderr)
        return 1

    items = json.loads(Path(args.input).read_text(encoding="utf-8"))
    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)

    pending = [
        item for item in items
        if args.force or not (out_dir / f"{item['key']}.mp3").is_file()
        or (out_dir / f"{item['key']}.mp3").stat().st_size == 0
    ]
    print(f"{len(items)} guides, {len(items) - len(pending)} already made, {len(pending)} to make.")
    if not pending:
        return 0

    kokoro = Kokoro(str(model_path), str(voices_path))
    started = time.time()
    for index, item in enumerate(pending, start=1):
        audio, rate = kokoro.create(
            item["question"], voice=args.question_voice, speed=args.speed, lang="en-gb"
        )
        if item["answer"].strip():
            audio = np.concatenate(
                [audio, np.zeros(int(rate * PAUSE_SECONDS), dtype=audio.dtype)]
            )
            answer_audio, _ = kokoro.create(
                item["answer"], voice=args.answer_voice, speed=args.speed, lang="en-gb"
            )
            audio = np.concatenate([audio, answer_audio])
        make_mp3(audio, rate, out_dir / f"{item['key']}.mp3", args.bitrate)
        elapsed = time.time() - started
        print(
            f"{index}/{len(pending)} made in {elapsed:.0f}s "
            f"({len(audio) / rate:.1f}s audio).",
            flush=True,
        )
    return 0


if __name__ == "__main__":
    sys.exit(main())
