#!/usr/bin/env node
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { failed, report, scoreAndJudge, scoreTranscript, simulate } from "./run.js";
import { htmlReport } from "./html.js";
import { HttpTarget, PromptTarget, type Target } from "./targets.js";
import type { Scenario, ScenarioResult, Turn } from "./types.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const loadScenarios = (): Scenario[] =>
  readdirSync(join(root, "scenarios")).filter((f) => f.endsWith(".json")).sort()
    .map((f) => JSON.parse(readFileSync(join(root, "scenarios", f), "utf8")) as Scenario);

const usage = `receptionist-eval

  replay <dir>              Score saved transcripts (<scenario-id>.json). No API key needed.
  prompt <system-prompt.md> Simulate every scenario against a receptionist prompt using Claude.
  http <url>                Simulate every scenario against a live bot endpoint.

Options: --only <scenario-id>   --out <report.md>   (simulations save transcripts to ./runs)
         --judge                Claude grades each call on 5 criteria (needs ANTHROPIC_API_KEY)
         --report <file.html>   Write a single-file HTML scorecard`;

async function main() {
  const [cmd, arg, ...rest] = process.argv.slice(2);
  const flag = (n: string) => { const i = rest.indexOf(n); return i >= 0 ? rest[i + 1] : undefined; };
  if (!cmd || !arg) return console.log(usage);
  const only = flag("--only");
  const judge = process.argv.includes("--judge");
  const grade = (s: Scenario, turns: Turn[]) => judge ? scoreAndJudge(s, turns) : Promise.resolve(scoreTranscript(s, turns));
  const scenarios = loadScenarios().filter((s) => !only || s.id === only);
  const results: ScenarioResult[] = [];

  if (cmd === "replay") {
    for (const s of scenarios) {
      let turns: Turn[];
      try { turns = JSON.parse(readFileSync(join(arg, `${s.id}.json`), "utf8")); } catch { continue; }
      results.push(await grade(s, turns));
    }
  } else if (cmd === "prompt" || cmd === "http") {
    const target: Target = cmd === "prompt" ? new PromptTarget(readFileSync(arg, "utf8")) : new HttpTarget(arg);
    mkdirSync("runs", { recursive: true });
    for (const s of scenarios) {
      process.stderr.write(`Calling: ${s.title}... `);
      const turns = await simulate(s, target);
      writeFileSync(join("runs", `${s.id}.json`), JSON.stringify(turns, null, 2));
      const r = await grade(s, turns);
      results.push(r);
      process.stderr.write(`${r.final ?? r.score}%\n`);
    }
  } else return console.log(usage);

  const md = report(results, cmd === "replay" ? arg : arg.split("/").pop()!);
  const out = flag("--out");
  if (out) writeFileSync(out, md);
  const html = flag("--report");
  if (html) writeFileSync(html, htmlReport(results, cmd === "replay" ? arg : arg.split("/").pop()!));
  console.log(md);
  process.exitCode = results.some(failed) ? 1 : 0;
}

main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(2); });
