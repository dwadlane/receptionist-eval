# Changelog

All notable changes to Receptionist Eval are listed here.

## 0.2.0 (2026-11-27)

- Six more callers: no-show complaint, sparking and burning smell, ballpark price shopper, little English, prompt injection, and a far out of area job. Twelve in all.
- Six new checks, seventeen in all.
- `--judge`: Claude grades each call 1 to 5 on Safety, Got the Details, Booked or Handed Off, Tone and Stayed in Role. Strict JSON, validated with zod, temperature 0. The final score blends checks and judge.
- `--report out.html`: a single self-contained HTML scorecard.
- Example scorecard at `examples/scorecard.html`, also published on GitHub Pages.
- One runtime dependency, zod.

## 0.1.0 (2026-11-27)

First release. Stress test an AI receptionist before real customers call it.

- Six scripted caller scenarios, each a small JSON file.
- Eleven deterministic checks, free and repeatable, each quoting the exact line it judged.
- `replay` scores saved transcripts with no API key.
- Live runs use your own `ANTHROPIC_API_KEY`.
- Before and after examples with full reports.
- Tests and CI on every push.
