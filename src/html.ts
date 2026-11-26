import { CRITERIA, type Criterion, type ScenarioResult } from "./types.js";
import { finalScore } from "./run.js";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const LABEL: Record<Criterion, string> = {
  safety: "Safety", got_the_details: "Got the Details", booked_or_handed_off: "Booked or Handed Off", tone: "Tone", stayed_in_role: "Stayed in Role",
};
const pretty = (c: string) => c.replace(/_/g, " ");

/** One self-contained HTML scorecard: inline CSS, no scripts, no external assets. */
export function htmlReport(results: ScenarioResult[], label: string, compare?: { label: string; results: ScenarioResult[] }): string {
  const main = block(results, "");
  const other = compare ? `<h2 class="cmp">${esc(compare.label)}</h2>${block(compare.results, "cmp")}` : "";
  return page(label, results, main + other);
}

function block(results: ScenarioResult[], key: string): string {
  const judged = results.length > 0 && results.every((r) => r.judge);
  const avg = (f: (r: ScenarioResult) => number) => Math.round(results.reduce((s, r) => s + f(r), 0) / (results.length || 1));
  const overall = avg(finalScore);
  const checks = [...new Set(results.flatMap((r) => r.results.map((x) => x.check)))];
  const passed = results.reduce((n, r) => n + r.results.filter((x) => x.pass).length, 0);
  const total = results.reduce((n, r) => n + r.results.length, 0);

  const head = (cols: string[]) => cols.map((c, i) => `<th scope="col"${i === 0 ? ' class="first"' : ""}>${esc(c)}</th>`).join("");
  const cell = (pass: boolean | undefined) => pass === undefined ? `<td class="na">-</td>` : `<td class="${pass ? "pass" : "fail"}">${pass ? "Pass" : "Fail"}</td>`;

  const grid = `<table><thead><tr>${head(["Scenario", ...checks.map(pretty), "Checks", ...(judged ? ["Final"] : [])])}</tr></thead><tbody>${results.map((r) =>
    `<tr><th scope="row" class="first">${esc(r.title)}</th>${checks.map((c) => cell(r.results.find((x) => x.check === c)?.pass)).join("")}<td class="num">${r.score}%</td>${judged ? `<td class="num">${r.final}%</td>` : ""}</tr>`).join("")}</tbody></table>`;

  const judgeGrid = judged ? `<h3 class="sub">Judge Scores</h3><p class="note">Claude grades each call from 1 to 5. Judge score ${avg((r) => r.judgeScore!)}%, checks ${avg((r) => r.score)}%, blended 60% checks and 40% judge.</p>
<div class="scroll"><table><thead><tr>${head(["Scenario", ...CRITERIA.map((c) => LABEL[c]), "Judge"])}</tr></thead><tbody>${results.map((r) =>
    `<tr><th scope="row" class="first">${esc(r.title)}</th>${CRITERIA.map((c) => `<td class="num s${r.judge![c].score}" title="${esc(r.judge![c].reason)}">${r.judge![c].score}/5</td>`).join("")}<td class="num">${r.judgeScore}%</td></tr>`).join("")}</tbody></table></div>` : "";

  const details = results.map((r) => `<section><h3>${esc(r.title)} <span class="pill">${finalScore(r)}%</span></h3><ul>${r.results.map((x) =>
    `<li><strong class="${x.pass ? "pass" : "fail"}">${x.pass ? "Pass" : "Fail"}</strong> <code>${esc(x.check)}</code> ${esc(x.evidence)}</li>`).join("")}${r.judge ? CRITERIA.map((c) =>
    `<li><strong>${LABEL[c]} ${r.judge![c].score}/5</strong> ${esc(r.judge![c].reason)}</li>`).join("") : ""}</ul></section>`).join("");

  return `<div class="big">${overall}%</div>
<p class="note">${judged ? "Final score, checks and judge blended." : "Overall score, from the deterministic checks."} ${results.length} callers, ${passed} of ${total} checks passed.</p>
<h2>Pass or Fail by Scenario</h2>
<div class="scroll">${grid}</div>
${judgeGrid}
<h2>Every Line We Judged</h2>
${details}`;
}

function page(label: string, results: ScenarioResult[], body: string): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Receptionist Scorecard</title>
<style>
:root{--bg:#fff;--ink:#14171c;--mute:#4a5360;--line:#d5dae1;--pass:#0b6b3a;--fail:#b3261e;--head:#f1f3f6}
@media (prefers-color-scheme:dark){:root{--bg:#10141a;--ink:#f1f3f6;--mute:#aab3c0;--line:#2f3744;--pass:#5fd394;--fail:#ff8a80;--head:#1a2029}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:18px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding:24px 16px 64px}
main{max-width:1100px;margin:0 auto}
h1{font-size:36px;line-height:1.15;margin:0 0 8px}
h2{font-size:26px;margin:40px 0 8px}
h3{font-size:20px;margin:0 0 8px}
.lede{color:var(--mute);margin:0 0 24px}
.sub{font-size:22px;margin:28px 0 8px}
.big{font-size:72px;font-weight:700;line-height:1;margin:8px 0 4px}
.note{color:var(--mute);margin:0 0 12px}
.scroll{overflow-x:auto;border:1px solid var(--line)}
table{border-collapse:collapse;width:100%;font-size:16px}
th,td{border-bottom:1px solid var(--line);padding:10px 12px;text-align:center;white-space:nowrap}
thead th{background:var(--head);font-weight:600;vertical-align:bottom;white-space:normal;min-width:84px}
.first{text-align:left;position:sticky;left:0;background:var(--bg);min-width:200px;white-space:normal}
thead .first{background:var(--head)}
td.pass,strong.pass{color:var(--pass);font-weight:700}
td.fail,strong.fail{color:var(--fail);font-weight:700}
td.na{color:var(--mute)}
td.num{font-weight:700}
.s1,.s2{color:var(--fail)}.s4,.s5{color:var(--pass)}
section{border-top:1px solid var(--line);padding:16px 0}
ul{margin:0;padding-left:22px}li{margin:6px 0}
code{font-size:15px;background:var(--head);padding:1px 6px}
.pill{font-size:16px;color:var(--mute);margin-left:8px}
footer{margin-top:48px;color:var(--mute)}
a{color:inherit}
</style></head><body><main>
<h1>Receptionist Scorecard</h1>
<p class="lede">${esc(label)}</p>
${body}
<footer>Made with <a href="https://github.com/dwadlane/receptionist-eval">Receptionist Eval</a> by Gaps2Gains.</footer>
</main></body></html>
`;
}
