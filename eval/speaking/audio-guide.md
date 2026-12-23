# Private audio for spoken cases

The rater needs audio to give a pronunciation band. A transcript is not enough.
The app does not save recordings, so the audio must be recorded for this set.

## What to record

Only voice answers need audio. Typed answers never get a pronunciation band.

| Case | Spoken answers |
| --- | --- |
| p2-02 | all 3 (quick, voice) |
| p2-03 | p2-skill, p3-internet (quick, mixed) |
| p2-04 | all 3 (quick, voice) |
| p2-06 | all 3 (quick, voice) |
| p2-08 | all 3 (quick, voice) |
| p2-09 | all 3 (quick, voice) |
| p2-13 | all 7 (full, voice) |
| p2-14 | all 7 (full, voice) |
| p2-15 | Parts 2 and 3: p2-skill, p3-giveup, p3-internet, p3-school (4 answers, full, mixed) |
| p2-16 | all 7 (full, voice) |
| p2-18 | all 7 (full, voice) |
| p2-20 | all 7 (full, voice) |

That is 12 cases and 56 spoken answers.

## Who records

Use consenting adults who are not real SayThi users. Do not use real user
recordings, public videos, or copied audio. The transcripts are original
practice answers, so read them as natural speech.

- Keep the speaker the same for every answer in one case.
- Different cases can use different speakers. Use speakers of different
  levels and accents so the set covers a range.
- Read the transcript as written. Do not add or remove words to make the
  English better. Small natural changes are fine; the case transcript stays
  the app input.
- Match the level the answer shows: slow and choppy for the low cases, fluent
  for the high cases. Keep the length close to the `durationSec` in the case
  file.
- p2-20 is for low speech-recognition confidence. Record it a little quiet or
  with light background noise, but still clear to a listener.
- Do not put names, faces, or other personal data in the audio or file names.

## Where to keep audio

Keep audio outside git. Two safe places:

1. A private folder on the rater's computer or a private shared drive.
2. The local folder `eval/speaking/private-audio/`, which is ignored by git.

Do not put audio in `eval/speaking/cases/` or anywhere else in the repo. Do
not send audio to PostHog, the app, or the AI provider for this work.

## File names

Use one folder per case. One file per spoken answer is best, so the rater can
follow the transcript:

```
<audio folder>/p2-02/p1-relax.webm
<audio folder>/p2-02/p2-skill.webm
<audio folder>/p2-02/p3-internet.webm
```

If one full-case recording is easier, name it `case` and cover every spoken
answer in order:

```
<audio folder>/p2-13/case.m4a
```

Allowed extensions: `webm`, `mp3`, `m4a`, `wav`, `ogg`, `mp4`.

## Check the folder

Run the check. It reads file names only and opens no audio:

```bash
bun scripts/speaking-audio-check.ts --dir /path/to/private-audio
```

Or put the folder path in `SPEAKING_AUDIO_DIR` and run it with no options.
Use `--case p2-02` to check one case. The check exits 1 when any spoken answer
has no audio.

## How the rater listens

1. Open one case folder. Read the case answers and listen to the audio for the
   spoken answers.
2. Rate fluency, vocabulary and grammar from the transcript and audio.
3. Rate pronunciation from the audio only, on the whole case.
4. If a case has no audio, leave pronunciation blank. Do not guess.
5. Rate typed-only cases: pronunciation is `N/A`.
6. Write the bands in `labeling-template.csv`, including a short reason for
   pronunciation.

Do not give the rater the planned bands, the file names that hint at level,
or any AI score.

## Who can help

I can record nothing myself. I need from you:

- The audio files, put in a private folder with the names above.
- The name of the rater (or a code name) and the date.
- A short note on any answer where the recording does not match the
  transcript, so we can decide whether to fix the transcript.
