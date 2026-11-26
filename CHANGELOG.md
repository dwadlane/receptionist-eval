# Changelog

All notable changes to Receptionist Eval are listed here.

## 0.1.0 (2026-11-27)

First release. Stress test an AI receptionist before real customers call it.

- Six scripted caller scenarios, each a small JSON file.
- Eleven deterministic checks, free and repeatable, each quoting the exact line it judged.
- `replay` scores saved transcripts with no API key.
- Live runs use your own `ANTHROPIC_API_KEY`.
- Before and after examples with full reports.
- Tests and CI on every push.
