# YouTube mock-test candidates for the golden set

Checked on 2026-12-22 from public search results and video pages. This is a
starting shortlist only. No video, audio, or transcript was copied.

## Candidates by claimed band

| Claimed band | Video | Channel | What the listing shows | Notes |
| --- | --- | --- | --- | --- |
| 4.0 | [IELTS Speaking Test band 4 with expert feedback 2026](https://www.youtube.com/watch?v=tJRBQoaWo_Q) | Ross IELTS Academy | Mock test with a band 4 candidate from Mexico, plus feedback | Duration and captions not verified. Older similar video: [qLf6L-Y27M0](https://www.youtube.com/watch?v=qLf6L-Y27M0) (21:04, 4 years old). |
| 4.5 | [IELTS Speaking Test Band score 4.5 with feedback](https://www.youtube.com/watch?v=ieC5K0kpNro) | Ross IELTS Academy | 19:51, Parts 1-3, examiner feedback at end | Transcript shown. Another option: [73r5LZrSLGY](https://www.youtube.com/watch?v=73r5LZrSLGY) (edm IELTS, 17:40) has title 4.5 but description says 5.5; avoid unless verified. |
| 5.0 | [IELTS Speaking full test band score 5 with feedback](https://www.youtube.com/watch?v=BnUQkGvXMlg) | Ross IELTS Academy | 20:29, described as a full speaking test | Part markers and captions not verified. |
| 5.5 | [IELTS Speaking Test Band score 5.5 - 2025 (from France)](https://www.youtube.com/watch?v=RKWtumo35Ro) | Ross IELTS Academy | Chapters include leisure, neighbourhood, cue card, lost item, discussion; transcript shown | Duration not verified. Alternates: [Eju1BOt0-qA](https://www.youtube.com/watch?v=Eju1BOt0-qA), [eMPthIIkV08](https://www.youtube.com/watch?v=eMPthIIkV08) (15:00). |
| 6.0 | [IELTS Speaking Test band score 6 with feedback](https://www.youtube.com/watch?v=0aVsRuDojYI) | Ross IELTS Academy | 21:24, Parts 1-3, feedback | Transcript shown. |
| 6.5 | [IELTS Speaking Test band score 6.5 with feedback](https://www.youtube.com/watch?v=ECUmZ_NQZpM) | Ross IELTS Academy | About 23:14, Parts 1-3, feedback | Transcript shown. Also [US_pz_Z6GCk](https://www.youtube.com/watch?v=US_pz_Z6GCk) (E2 IELTS, 39:00, ex-examiner Mark) and [eDg8Cu0--pM](https://www.youtube.com/watch?v=eDg8Cu0--pM) (E2 IELTS, 26:30). |
| 7.0 | [IELTS Speaking Test band score 7 with feedback](https://www.youtube.com/watch?v=xnaOzlC2RXg) | Ross IELTS Academy | 17:20, long-turn topic, discussion, feedback | Transcript shown. Example video: [IELTS Speaking Band 7+ Practice Test](https://www.youtube.com/watch?v=YODIiPkVKAc) (IELTS with Charles) claims Band 7+, Parts 1-3 plus analysis; exact length unverified. Also [elhXXacJICA](https://www.youtube.com/watch?v=elhXXacJICA) (edm IELTS, 15:03, Band 7.0). |
| 7.5 | [IELTS Speaking Test band score 7.5 with detailed feedback 2026](https://www.youtube.com/watch?v=urgwepBejqg) | Ross IELTS Academy | About 25:53, Part 1, Part 2, Part 3, feedback from 14:13 | Transcript shown. Alternate: [P6tFVJL07iM](https://www.youtube.com/watch?v=P6tFVJL07iM) (from Italy). |
| 8.0 | [IELTS Speaking Mock Test - Band 8](https://www.youtube.com/watch?v=ZDv9njERj0s) | IELTS Advantage | 20:33, full mock Parts 1-3, feedback and band scores | Transcript shown. Also [MUj-UaHrHS8](https://www.youtube.com/watch?v=MUj-UaHrHS8) (edm IELTS, 14:14, Band 8.0) and [wuKvH8a9aug](https://www.youtube.com/watch?v=wuKvH8a9aug) (Ross, 19:41, Band 8). |

## Limits before using these for the golden set

1. **Claimed bands are not labels.** The band in each title or description is
   the channel's claim, not an official IELTS result. Do not show it to the
   rater. A teacher or examiner must label blind. Use the claimed band only to
   choose a balanced set of cases.
2. **Different questions.** All videos use different questions from our
   built-in test. Phase 1 case files only allow the built-in default test
   question ids per mode. Using these videos needs a harness change first:
   store each video's part prompts, bullets and answer segments in the case
   file, and let the scorer accept custom questions.
3. **App test shape.** SayThi has 3 answers (quick) or 7 answers (full), with
   fixed time limits and one answer per question. A YouTube mock test may have
   5-12 questions and examiner speech mixed in. Someone must cut the candidate
   answers, write the exact question prompts, and record start and end times
   for each answer.
4. **No ASR confidence.** The local score and the AI prompt use speech-to-text
   confidence. A YouTube video does not include that number. If we do not run
   the audio through speech-to-text, `confidence` must stay `null` and
   pronunciation numbers will not match the live app conditions.
5. **Transcript accuracy.** YouTube captions can be auto-generated and can
   contain errors. If we use a transcript, it must be checked against the
   audio by a person. Do not edit it to make the English better.
6. **Copyright and YouTube terms.** Do not download, re-upload, or commit the
   audio or long transcripts without permission. Ask each channel for
   permission for private evaluation use. If they say no, use the video only
   as a link for the rater to listen to and do not copy its content.
7. **Feedback sections leak the answer.** Videos usually show the band and
   feedback at the end. The rater and the app inputs must use only Part 1 to
   Part 3, with no feedback part.
8. **Feedback language.** All candidates speak English. The app can produce
   English or Vietnamese feedback for any answer set. To test both languages,
   run the same case with `lang: "en"` and `lang: "vi"`, or keep the planned
   Phase 2 cases that already cover both report languages.

## Suggested next step

Keep the 20 original cases in `phase2-case-list.md` as the main golden set.
Use this YouTube shortlist as a second, external check: pick one video per
band from 4.0 to 8.0, ask the channels for permission, and have the teacher
label them. Extend the case schema for custom questions before adding any of
these to `eval/speaking/cases`.
