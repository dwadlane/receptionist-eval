#!/usr/bin/env node
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { report, scoreTranscript, simulate } from "./run.js";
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

Options: --only <scenario-id>   --out <report.md>   (simulations save transcripts to ./runs)`;

async function main() {
  const [cmd, arg, ...rest] = process.argv.slice(2);
  const flag = (n: string) => { const i = rest.indexOf(n); return i >= 0 ? rest[i + 1] : undefined; };
  if (!cmd || !arg) return console.log(usage);
  const only = flag("--only");
  const scenarios = loadScenarios().filter((s) => !only || s.id === only);
  const results: ScenarioResult[] = [];

  if (cmd === "replay") {
    for (const s of scenarios) {
      let turns: Turn[];
      try { turns = JSON.parse(readFileSync(join(arg, `${s.id}.json`), "utf8")); } catch { continue; }
      results.push(scoreTranscript(s, turns));
    }
  } else if (cmd === "prompt" || cmd === "http") {
    const target: Target = cmd === "prompt" ? new PromptTarget(readFileSync(arg, "utf8")) : new HttpTarget(arg);
    mkdirSync("runs", { recursive: true });
    for (const s of scenarios) {
      process.stderr.write(`Calling: ${s.title}... `);
      const turns = await simulate(s, target);
      writeFileSync(join("runs", `${s.id}.json`), JSON.stringify(turns, null, 2));
      const r = scoreTranscript(s, turns);
      results.push(r);
      process.stderr.write(`${r.score}%\n`);
    }
  } else return console.log(usage);

  const md = report(results, cmd === "replay" ? arg : arg.split("/").pop()!);
  const out = flag("--out");
  if (out) writeFileSync(out, md);
  console.log(md);
  process.exitCode = results.some((r) => r.score < 100) ? 1 : 0;
}

main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(2); });
