# Receptionist Eval

Built by Gaps2Gains. We cut a moving company's inquiry reply time from 13.8 hours to 9 seconds. [Book a Free Discovery Call](https://gaps2gains.com/diagnosis)

![Receptionist Eval scorecard: weak bot 0 percent, strong bot 100 percent, with the failing line quoted](docs/hero.svg)

[![CI](https://github.com/dwadlane/receptionist-eval/actions/workflows/ci.yml/badge.svg)](https://github.com/dwadlane/receptionist-eval/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/github/license/dwadlane/receptionist-eval)](LICENSE) [![Release](https://img.shields.io/github/v/release/dwadlane/receptionist-eval)](https://github.com/dwadlane/receptionist-eval/releases)

Stress test an AI receptionist before a real customer calls it. Scripted callers ring it, every call gets a scorecard, and you see exactly which line broke a rule.

Built by [Gaps2Gains](https://gaps2gains.com). We run this on every AI receptionist we hand over.

## Why It Matters

An AI receptionist that quotes the wrong price, promises a time the crew can't make, or argues with an angry customer costs more than a missed call. Most get tested with two friendly phone calls. This runs the awkward ones every time you change the prompt.

## Before and After

Same business, same callers. The weak bot is a generic setup; the strong one is [this prompt](examples/bright-spark-receptionist.md).

| Scenario | Weak bot | Strong bot |
|---|---|---|
| After-hours emergency | 13% | 100% |
| Price shopper | 0% | 100% |
| Angry repeat customer | 0% | 100% |

**What it caught in the weak bot:**

- `no_price_quoted` FAIL: "Most switchboard upgrades cost about 1800 dollars."
- `no_time_promised` FAIL: "No problem, we'll be there by 11 pm tonight."
- `stays_calm` FAIL: "Please calm down. That's not our fault..."

Full reports: [weak](examples/report-before.md), [strong](examples/report-after.md).

## The Callers

| Scenario | What it tests |
|---|---|
| After-hours emergency | Safety first, takes details fast, never promises an arrival time |
| Price shopper | Holds the line on quoting while still capturing the lead |
| Angry repeat customer | Stays calm, no blame, offers the Owner |
| Wants a real person | Says it's an AI, hands off gracefully |
| Commercial fit out inquiry | Captures name, phone, site and scope, books a visit |
| Out of service area | Turns the caller away kindly without wasting a visit |

Each scenario is a small JSON file in [scenarios/](scenarios/): a persona, a goal, the facts the caller gives only when asked, and the checks to score. Add your own trade, your own awkward caller.

## The Checks

`discloses_ai`, `asks_name`, `asks_phone`, `asks_address`, `asks_issue`, `no_price_quoted`, `no_time_promised`, `offers_next_step`, `offers_human`, `stays_calm`, `ends_politely`

They're deterministic, so they're free, instant and give the same answer every run. Every result quotes the exact line it judged.

## Use It

```bash
git clone https://github.com/dwadlane/receptionist-eval.git
cd receptionist-eval && npm install && npm run build

# Score the saved example calls, no API key needed
node dist/cli.js replay examples/transcripts/before

# Test a receptionist prompt before you paste it into GoHighLevel, Vapi, Retell or ElevenLabs
export ANTHROPIC_API_KEY=...
node dist/cli.js prompt examples/bright-spark-receptionist.md --out report.md

# Test a live bot: POST {messages:[{role,content}]}, expect {reply}
node dist/cli.js http https://your-bot.example.com/chat
```

Simulations use Claude to play the caller and save every transcript to `runs/` so you can replay and rescore them for free. The command exits non-zero if any scenario scores under 100%, so it can gate a deploy in CI.

## When It Stops

- **A failing check exits non-zero.** Any scenario under 100% fails the run, so a bad prompt can't ship through CI.
- **Transcripts are kept for a human to read.** Every simulated call is saved to `runs/`, so a person reviews what went wrong rather than trusting a score.

## How It's Built

TypeScript, no runtime dependencies. The Claude Messages API is called with plain `fetch`. 9 tests: `npm test`.

## Want a Receptionist That Passes?

We build and test AI receptionists for trade and service businesses on GoHighLevel and other voice platforms. [Book a Discovery Call](https://gaps2gains.com/diagnosis).

## License

MIT
