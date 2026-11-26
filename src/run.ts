import { runCheck, score } from "./checks.js";
import { blend, judgeFails, judgeScore, judgeTranscript } from "./judge.js";
import { SimulatedCaller, type Target } from "./targets.js";
import { CRITERIA, type JudgeResult, type Scenario, type ScenarioResult, type Turn } from "./types.js";

export function scoreTranscript(s: Scenario, turns: Turn[]): ScenarioResult {
  const results = s.checks.map((c) => runCheck(c, turns));
  return { scenario: s.id, title: s.title, turns: turns.length, results, score: score(results) };
}

/** Adds the judge's grades and the blended score to a deterministic result. */
export function withJudge(r: ScenarioResult, j: JudgeResult): ScenarioResult {
  const js = judgeScore(j);
  return { ...r, judge: j, judgeScore: js, final: blend(r.score, js) };
}

export async function scoreAndJudge(s: Scenario, turns: Turn[], opts: Parameters<typeof judgeTranscript>[2] = {}): Promise<ScenarioResult> {
  return withJudge(scoreTranscript(s, turns), await judgeTranscript(s, turns, opts));
}

/** A result fails on any failed check, or, when judged, any judge criterion under the floor. */
export const failed = (r: ScenarioResult) => r.score < 100 || (!!r.judge && judgeFails(r.judge));

export const finalScore = (r: ScenarioResult) => r.final ?? r.score;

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
  const avg = (f: (r: ScenarioResult) => number) => Math.round(results.reduce((s, r) => s + f(r), 0) / (results.length || 1));
  const judged = results.length > 0 && results.every((r) => r.judge);
  const lines = [`# Receptionist Scorecard: ${label}`, "", judged
    ? `**Overall: ${avg(finalScore)}%** across ${results.length} scenarios (checks ${avg((r) => r.score)}%, judge ${avg((r) => r.judgeScore!)}%)`
    : `**Overall: ${avg((r) => r.score)}%** across ${results.length} scenarios`, ""];
  lines.push(judged ? "| Scenario | Final | Checks | Judge | Failed checks |" : "| Scenario | Score | Failed checks |", judged ? "|---|---|---|---|---|" : "|---|---|---|");
  for (const r of results) {
    const bad = r.results.filter((x) => !x.pass).map((x) => x.check).join(", ") || "none";
    lines.push(judged ? `| ${r.title} | ${r.final}% | ${r.score}% | ${r.judgeScore}% | ${bad} |` : `| ${r.title} | ${r.score}% | ${bad} |`);
  }
  for (const r of results) {
    lines.push("", `## ${r.title} (${finalScore(r)}%)`, "");
    for (const x of r.results) lines.push(`- ${x.pass ? "PASS" : "FAIL"} \`${x.check}\`: ${x.evidence}`);
    if (r.judge) {
      lines.push("", "Judge:", "");
      for (const c of CRITERIA) lines.push(`- ${c}: ${r.judge[c].score}/5. ${r.judge[c].reason}`);
    }
  }
  return lines.join("\n") + "\n";
}
