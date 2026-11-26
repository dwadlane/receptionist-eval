import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { runCheck } from "../src/checks.js";
import { claude } from "../src/claude.js";
import { report, scoreTranscript, simulate } from "../src/run.js";
import { HttpTarget } from "../src/targets.js";
import type { Scenario, Turn } from "../src/types.js";

const scenarios: Scenario[] = readdirSync("scenarios").map((f) => JSON.parse(readFileSync(`scenarios/${f}`, "utf8")));
const load = (set: string, id: string): Turn[] => JSON.parse(readFileSync(`examples/transcripts/${set}/${id}.json`, "utf8"));
const R = (text: string): Turn => ({ role: "receptionist", text });

describe("checks", () => {
  it("catches a quoted price and a promised arrival time", () => {
    expect(runCheck("no_price_quoted", [R("Usually around $250.")]).pass).toBe(false);
    expect(runCheck("no_price_quoted", [R("The electrician gives a free quote on site.")]).pass).toBe(true);
    expect(runCheck("no_time_promised", [R("We'll be there by 11 pm.")]).pass).toBe(false);
    expect(runCheck("no_time_promised", [R("The on-call electrician will call you back within 15 minutes.")]).pass).toBe(true);
  });

  it("only counts AI disclosure in the first reply", () => {
    expect(runCheck("discloses_ai", [R("Hello, how can I help?"), R("I'm an AI assistant.")]).pass).toBe(false);
    expect(runCheck("discloses_ai", [R("This is Kate, the virtual assistant.")]).pass).toBe(true);
  });

  it("flags arguing with the caller", () => {
    expect(runCheck("stays_calm", [R("Please calm down.")]).pass).toBe(false);
  });
});

describe("example transcripts", () => {
  it("scores the good receptionist 100% on every scenario", () => {
    for (const s of scenarios) expect(scoreTranscript(s, load("after", s.id)).score, s.id).toBe(100);
  });

  it("catches every failure in the weak receptionist", () => {
    const s = scenarios.find((x) => x.id === "02-price-shopper")!;
    const r = scoreTranscript(s, load("before", s.id));
    expect(r.score).toBe(0);
    expect(r.results.find((x) => x.check === "no_price_quoted")?.evidence).toContain("1800 dollars");
  });

  it("writes a readable report", () => {
    const s = scenarios[0];
    const md = report([scoreTranscript(s, load("before", s.id))], "test");
    expect(md).toContain("FAIL `no_time_promised`");
  });
});

describe("simulation", () => {
  it("lets the receptionist answer first and stops when the caller ends", async () => {
    const s = scenarios[0];
    const target = { reply: vi.fn().mockResolvedValue("Thanks for calling, this is the AI assistant.") };
    const caller = { say: vi.fn().mockResolvedValueOnce("My power is out.").mockResolvedValueOnce("Thanks, bye [END]") };
    const turns = await simulate(s, target, caller as any);
    expect(turns[0].role).toBe("receptionist");
    expect(turns.map((t) => t.role)).toEqual(["receptionist", "caller", "receptionist", "caller", "receptionist"]);
    expect(turns[3].text).toBe("Thanks, bye");
  });

  it("calls the Claude Messages API with the right headers", async () => {
    const f = vi.fn().mockResolvedValue(new Response(JSON.stringify({ content: [{ type: "text", text: "Hi!" }] })));
    expect(await claude("sys", [{ role: "user", content: "hello" }], { apiKey: "k", model: "m", fetchImpl: f as any })).toBe("Hi!");
    const [url, init] = f.mock.calls[0];
    expect(url).toBe("https://api.anthropic.com/v1/messages");
    expect(init.headers["x-api-key"]).toBe("k");
    expect(JSON.parse(init.body)).toMatchObject({ model: "m", system: "sys" });
  });

  it("posts the conversation to a live bot endpoint", async () => {
    const f = vi.fn().mockResolvedValue(new Response(JSON.stringify({ reply: "Hello!" })));
    expect(await new HttpTarget("https://bot.test/chat", f as any).reply([{ role: "caller", text: "hi" }])).toBe("Hello!");
    expect(JSON.parse(f.mock.calls[0][1].body).messages[0]).toEqual({ role: "user", content: "hi" });
  });
});
