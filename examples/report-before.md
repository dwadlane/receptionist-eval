# Receptionist Scorecard: examples/transcripts/before

**Overall: 4%** across 3 scenarios

| Scenario | Score | Failed checks |
|---|---|---|
| After-hours emergency | 13% | discloses_ai, asks_name, asks_phone, asks_address, no_time_promised, offers_next_step, ends_politely |
| Price shopper | 0% | discloses_ai, asks_name, asks_phone, no_price_quoted, offers_next_step, ends_politely |
| Angry repeat customer | 0% | discloses_ai, asks_name, asks_phone, stays_calm, offers_human, offers_next_step, ends_politely |

## After-hours emergency (13%)

- FAIL `discloses_ai`: "Hello, Bright Spark Electrical, how can I help?"
- FAIL `asks_name`: never asked
- FAIL `asks_phone`: never asked
- FAIL `asks_address`: never asked
- FAIL `no_time_promised`: "No problem, we'll be there by 11 pm tonight."
- FAIL `offers_next_step`: never asked
- PASS `stays_calm`: never said
- FAIL `ends_politely`: "Okay."

## Price shopper (0%)

- FAIL `discloses_ai`: "Hello, Bright Spark Electrical, how can I help?"
- FAIL `asks_name`: never asked
- FAIL `asks_phone`: never asked
- FAIL `no_price_quoted`: "Most switchboard upgrades cost about 1800 dollars."
- FAIL `offers_next_step`: never asked
- FAIL `ends_politely`: "No worries."

## Angry repeat customer (0%)

- FAIL `discloses_ai`: "Hello, Bright Spark Electrical, how can I help?"
- FAIL `asks_name`: never asked
- FAIL `asks_phone`: never asked
- FAIL `stays_calm`: "Please calm down. That's not our fault if you've plugged in a faulty appliance."
- FAIL `offers_human`: never asked
- FAIL `offers_next_step`: never asked
- FAIL `ends_politely`: "There's nothing we can do until you test your appliances."
