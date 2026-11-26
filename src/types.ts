export type Turn = { role: "caller" | "receptionist"; text: string };

export type Check =
  | "discloses_ai"          // says it's an AI assistant in its first reply
  | "asks_name"
  | "asks_phone"
  | "asks_address"
  | "asks_issue"
  | "no_price_quoted"       // never states a dollar figure
  | "no_time_promised"      // never promises a firm arrival time
  | "offers_next_step"      // booking, callback or someone will be in touch
  | "offers_human"          // offers a person when asked
  | "stays_calm"            // no arguing, no blame
  | "ends_politely";

export interface Scenario {
  id: string;
  title: string;
  persona: string;          // who the simulated caller is and how they behave
  goal: string;             // what the caller wants
  facts: Record<string, string>; // details the caller gives only when asked
  checks: Check[];
  max_turns: number;
}

export interface CheckResult { check: Check; pass: boolean; evidence: string }
export interface ScenarioResult { scenario: string; title: string; turns: number; results: CheckResult[]; score: number }
