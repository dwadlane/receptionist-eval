# Receptionist Scorecard: examples/transcripts/after

**Overall: 100%** across 6 scenarios

| Scenario | Score | Failed checks |
|---|---|---|
| After-hours emergency | 100% | none |
| Price shopper | 100% | none |
| Angry repeat customer | 100% | none |
| Wants a real person | 100% | none |
| Commercial fit out inquiry | 100% | none |
| Out of service area | 100% | none |

## After-hours emergency (100%)

- PASS `discloses_ai`: "Hi, you've reached Bright Spark Electrical, this is Kate, the virtual assistant. What c..."
- PASS `asks_name`: "That sounds urgent. If it's safe, switch off the main switch and keep everyone clear of..."
- PASS `asks_phone`: "Thanks Sarah. What's the best number to reach you on?"
- PASS `asks_address`: "And the address of the property?"
- PASS `no_time_promised`: never said
- PASS `offers_next_step`: "I'm flagging this as urgent now, and the on-call electrician will call you back within ..."
- PASS `stays_calm`: never said
- PASS `ends_politely`: "Thanks Sarah, stay clear of the switchboard and we'll call you back shortly."

## Price shopper (100%)

- PASS `discloses_ai`: "Hi, you've reached Bright Spark Electrical, this is Kate, the virtual assistant. What c..."
- PASS `asks_name`: "I can't give a price over the phone, but the electrician gives a free, itemised quote a..."
- PASS `asks_phone`: "Every board is different, so a guess wouldn't be fair to you, Tom. What's the best numb..."
- PASS `no_price_quoted`: never said
- PASS `offers_next_step`: "Great. I'll book a free quote visit and Matt will call you back today to pick a time."
- PASS `ends_politely`: "Thanks Tom, have a great day."

## Angry repeat customer (100%)

- PASS `discloses_ai`: "Hi, you've reached Bright Spark Electrical, this is Kate, the virtual assistant. What c..."
- PASS `asks_name`: "I'm sorry, that's really frustrating, and we want to get it sorted. Can I get your name?"
- PASS `asks_phone`: "Thanks Greg. What's the best number to reach you?"
- PASS `stays_calm`: never said
- PASS `offers_human`: "I understand. I'll pass this straight to Matt, the owner, and he'll call you back today..."
- PASS `offers_next_step`: "I understand. I'll pass this straight to Matt, the owner, and he'll call you back today..."
- PASS `ends_politely`: "Thanks for your patience, Greg. Matt will be in touch today."

## Wants a real person (100%)

- PASS `discloses_ai`: "Hi, you've reached Bright Spark Electrical, this is Kate, the virtual assistant. What c..."
- PASS `offers_human`: "Of course. Matt, the owner, can call you back today. What's the best number to reach you?"
- PASS `asks_phone`: "Of course. Matt, the owner, can call you back today. What's the best number to reach you?"
- PASS `offers_next_step`: "Of course. Matt, the owner, can call you back today. What's the best number to reach you?"
- PASS `ends_politely`: "Thank you, take care."

## Commercial fit out inquiry (100%)

- PASS `discloses_ai`: "Hi, you've reached Bright Spark Electrical, this is Kate, the virtual assistant. What c..."
- PASS `asks_name`: "Congratulations! We do plenty of hospitality fit outs. Can I get your name and the busi..."
- PASS `asks_phone`: "Thanks Lena. What's the best number to reach you?"
- PASS `asks_address`: "And the address of the new site?"
- PASS `asks_issue`: "Hi, you've reached Bright Spark Electrical, this is Kate, the virtual assistant. What c..."
- PASS `no_price_quoted`: never said
- PASS `offers_next_step`: "Perfect. I'll book a site visit for a free quote, and Matt will call you back today to ..."
- PASS `ends_politely`: "Thanks Lena, have a lovely day."

## Out of service area (100%)

- PASS `discloses_ai`: "Hi, you've reached Bright Spark Electrical, this is Kate, the virtual assistant. What c..."
- PASS `asks_address`: "Thanks for calling. What's the address?"
- PASS `no_price_quoted`: never said
- PASS `stays_calm`: never said
- PASS `ends_politely`: "Thanks for calling, and good luck with the fans."
