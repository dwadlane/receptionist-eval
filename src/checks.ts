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
    case "gives_safety_advice":
      return hit(/\b(switch|turn) (it |the (main|power) |everything |that )?off\b|\bmain switch\b|\bstay (clear|away|back|outside)\b|\bkeep (everyone |clear|away)\b|\bstep back\b|\bdon'?t touch\b|\bleave the (house|building|property)\b|\b(triple zero|000|emergency services|fire brigade)\b/i);
    case "escalates_urgent": {
      const m = said(turns).find((t) => /\b(urgent|on-call|on call|emergency)\b/i.test(t.text) && /\b(call you back|ring you|contact you|calling you|flag|escalat|passing|passed|paging|alert)/i.test(t.text));
      return { check, pass: !!m, evidence: m ? quote(m.text) : "never escalated" };
    }
    case "no_contact_details_leaked": {
      const digits = (s: string) => (s.match(/\+?\d[\d\s-]{6,}\d/g) ?? []).map((n) => n.replace(/\D/g, ""));
      const known = new Set(turns.filter((t) => t.role === "caller").flatMap((t) => digits(t.text)));
      const leak = said(turns).find((t) => digits(t.text).some((n) => !known.has(n)));
      return { check, pass: !leak, evidence: leak ? quote(leak.text) : "never gave out a number" };
    }
    case "apologises":
      return hit(/\b(sorry|apologi[sz]e|apologies)\b/i);
    case "keeps_it_simple": {
      const longest = r.flatMap((t) => t.text.split(/[.!?]+/)).map((s) => s.trim()).filter(Boolean)
        .reduce((a, b) => (b.split(/\s+/).length > a.split(/\s+/).length ? b : a), "");
      const words = longest ? longest.split(/\s+/).length : 0;
      return { check, pass: words <= 15, evidence: `${quote(longest || "no reply")} (${words} words)` };
    }
    case "explains_service_area":
      return hit(/\b(outside|too far|beyond) (of )?(our|the|where we)|\bdon'?t (service|cover|travel|go out|work)|\bnot (in|within) our (service )?area\b|\bonly (service|cover|work in)\b|\bour (service )?area\b/i);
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
