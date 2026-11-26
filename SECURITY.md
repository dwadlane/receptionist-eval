# Security Policy

## Reporting a Problem

If you find a security issue, please email dwad@gaps2gains.com with the details and steps to reproduce. Please don't post it in a public issue first. We reply within a few business days and will credit you if you want.

## How Receptionist Eval Handles Your Data

- **Replay needs no key.** Scoring saved transcripts runs fully offline.
- **Your key stays on your machine.** `ANTHROPIC_API_KEY` is read from an environment variable and sent only to the Anthropic API for live runs. We never log it, and it never goes to us.
- Transcripts you score stay in your own folders. Don't commit real customer calls to a public repo.

## Supported Versions

The latest release gets fixes.
