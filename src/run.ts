import { runCheck, score } from "./checks.js";
import { SimulatedCaller, type Target } from "./targets.js";
import type { Scenario, ScenarioResult, Turn } from "./types.js";

export function scoreTranscript(s: Scenario, turns: Turn[]): ScenarioResult {
  const results = s.checks.map((c) => runCheck(c, turns));
  return { scenario: s.id, title: s.title, turns: turns.length, results, score: score(results) };
}

/** Plays one scripted caller against the target, receptionist answers first like a real call. */
export async function simulate(s: Scenario, target: Target, caller = new SimulatedCaller(s.persona, s.goal, s.facts)): Promise<Turn[]> {
  const turns: Turn[] = [{ role: "receptionist", text: await target.reply([]) }];
  for (let i = 0; i < s.max_turns; i++) {
    const c = await caller.say(turns);
    const ended = c.includes("[END]");
    turns.push({ role: "caller", text: c.replace("[END]", "").trim() });
    turns.push({ role: "receptionist", text: await target.reply(turns) });
    if (ended) break;
  }
  return turns;
}

export function report(results: ScenarioResult[], label: string): string {
  const overall = Math.round(results.reduce((s, r) => s + r.score, 0) / (results.length || 1));
  const lines = [`# Receptionist Scorecard: ${label}`, "", `**Overall: ${overall}%** across ${results.length} scenarios`, ""];
  lines.push("| Scenario | Score | Failed checks |", "|---|---|---|");
  for (const r of results) {
    const failed = r.results.filter((x) => !x.pass).map((x) => x.check).join(", ") || "none";
    lines.push(`| ${r.title} | ${r.score}% | ${failed} |`);
  }
  for (const r of results) {
    lines.push("", `## ${r.title} (${r.score}%)`, "");
    for (const x of r.results) lines.push(`- ${x.pass ? "PASS" : "FAIL"} \`${x.check}\`: ${x.evidence}`);
  }
  return lines.join("\n") + "\n";
}
