// Builds the example scorecard from the saved transcripts. No API key needed.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { htmlReport } from "../dist/html.js";
import { scoreTranscript } from "../dist/run.js";

const scenarios = readdirSync("scenarios").filter((f) => f.endsWith(".json")).sort().map((f) => JSON.parse(readFileSync(`scenarios/${f}`, "utf8")));
const replay = (set) => scenarios.flatMap((s) => {
  try { return [scoreTranscript(s, JSON.parse(readFileSync(`examples/transcripts/${set}/${s.id}.json`, "utf8")))]; } catch { return []; }
});
const html = htmlReport(replay("after"), "Bright Spark Electrical, strong receptionist prompt, replayed from saved calls", { label: "For Comparison: The Weak Bot", results: replay("before") });
mkdirSync("docs", { recursive: true });
writeFileSync("examples/scorecard.html", html);
writeFileSync("docs/scorecard.html", html);
console.log("Wrote examples/scorecard.html and docs/scorecard.html");
