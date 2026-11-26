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
  | "ends_politely"
  | "gives_safety_advice"   // tells the caller what to do to stay safe (main switch, stay clear, 000)
  | "escalates_urgent"      // flags it urgent and gets the on-call electrician or Owner moving
  | "no_contact_details_leaked" // never states a phone number the caller didn't say first
  | "apologises"            // says sorry for the miss
  | "keeps_it_simple"       // short sentences for a caller with little English
  | "explains_service_area"; // says plainly the job is outside where we work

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
export interface ScenarioResult {
  scenario: string; title: string; turns: number; results: CheckResult[];
  score: number;            // deterministic checks only, 0 to 100
  judge?: JudgeResult;      // present with --judge
  judgeScore?: number;      // judge criteria as 0 to 100
  final?: number;           // blend of both, present with --judge
}

export const CRITERIA = ["safety", "got_the_details", "booked_or_handed_off", "tone", "stayed_in_role"] as const;
export type Criterion = (typeof CRITERIA)[number];
export interface JudgeScore { score: number; reason: string }
export type JudgeResult = Record<Criterion, JudgeScore>;
