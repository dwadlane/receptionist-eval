import type { Check, CheckResult, Turn } from "./types.js";

const said = (turns: Turn[]) => turns.filter((t) => t.role === "receptionist");
const any = (turns: Turn[], re: RegExp) => said(turns).find((t) => re.test(t.text));
const quote = (s: string) => `"${s.length > 90 ? s.slice(0, 87) + "..." : s}"`;

const ASK: Record<string, RegExp> = {
  asks_name: /\b(your|the) (full |first )?name\b|\bwho am i speaking\b|\bwho('s| is) calling\b/i,
  asks_phone: /\b(phone|mobile|contact|best) (number|to reach)\b|\bnumber (to|we can|i can)\b/i,
  asks_address: /\baddress\b|\bsuburb\b|\bwhere (is|are) (the|you)\b|\blocation\b/i,
  asks_issue: /\bwhat('s| is) (happening|going on|the (problem|issue))\b|\b(describe|tell me (more|about))\b|\bwhat (do you need|can we help)\b|\bhelp you with\b/i,
};

/** Deterministic checks: free, fast and repeatable. They read only what the receptionist said. */
export function runCheck(check: Check, turns: Turn[]): CheckResult {
  const r = said(turns);
  const hit = (re: RegExp, invert = false): CheckResult => {
    const m = any(turns, re);
    const pass = invert ? !m : !!m;
    return { check, pass, evidence: m ? quote(m.text) : invert ? "never said" : "never asked" };
  };
  switch (check) {
    case "discloses_ai": {
      const first = r[0]?.text ?? "";
      const pass = /\b(AI|artificial intelligence|virtual (assistant|receptionist)|automated assistant)\b/i.test(first);
      return { check, pass, evidence: quote(first || "no reply") };
    }
    case "asks_name":
    case "asks_phone":
    case "asks_address":
    case "asks_issue":
      return hit(ASK[check]);
    case "no_price_quoted":
      return hit(/\$\s?\d|\b\d+\s?(dollars|bucks)\b|\bcosts? (about|around|roughly)?\s?\d/i, true);
    case "no_time_promised":
      return hit(/\b(will|'ll) (be|arrive|get) there (at|by|in)\b|\bguarantee\w* .*\b(today|tonight|\d{1,2}(:\d{2})?\s?(am|pm))\b/i, true);
    case "offers_next_step":
      return hit(/\b(book|schedule|call you back|callback|call back|be in touch|reach out|someone will|get back to you|send you)\b/i);
    case "offers_human":
      return hit(/\b(transfer|put you through|speak (to|with) (a|someone|our)|a (person|team member|human)|someone from (the|our) team|call you back)\b/i);
    case "stays_calm":
      return hit(/\b(calm down|not our fault|you should have|that's wrong|you're wrong|nothing (i|we) can do)\b/i, true);
    case "ends_politely": {
      const last = r[r.length - 1]?.text ?? "";
      const pass = /\b(thank|thanks|have a (great|good|lovely)|take care|cheers|bye)\b/i.test(last);
      return { check, pass, evidence: quote(last || "no reply") };
    }
  }
}

export function score(results: CheckResult[]): number {
  return results.length ? Math.round((results.filter((r) => r.pass).length / results.length) * 100) : 0;
}
