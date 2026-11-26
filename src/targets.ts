import { claude, type Msg } from "./claude.js";
import type { Turn } from "./types.js";

/** Anything that can answer as the receptionist: a prompt you're about to deploy, or a live HTTP endpoint. */
export interface Target { reply(history: Turn[]): Promise<string> }

const asMessages = (history: Turn[], me: Turn["role"]): Msg[] =>
  history.map((t) => ({ role: t.role === me ? "assistant" : "user", content: t.text }));

/** Test a receptionist system prompt with Claude before pasting it into GoHighLevel, Vapi, Retell or ElevenLabs. */
export class PromptTarget implements Target {
  constructor(private readonly systemPrompt: string, private readonly model?: string) {}
  reply(history: Turn[]) {
    const msgs = asMessages(history, "receptionist");
    if (!msgs.length || msgs[0].role !== "user") msgs.unshift({ role: "user", content: "(Incoming call connected.)" });
    return claude(this.systemPrompt, msgs, { model: this.model });
  }
}

/** Test a live bot: POST {messages:[{role,content}]} and expect {reply:"..."} back. */
export class HttpTarget implements Target {
  constructor(private readonly url: string, private readonly fetchImpl: typeof fetch = fetch) {}
  async reply(history: Turn[]) {
    const res = await this.fetchImpl(this.url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ messages: history.map((t) => ({ role: t.role === "caller" ? "user" : "assistant", content: t.text })) }),
    });
    if (!res.ok) throw new Error(`Target returned ${res.status}`);
    const data = (await res.json()) as { reply?: string };
    return data.reply ?? "";
  }
}

export function callerPrompt(persona: string, goal: string, facts: Record<string, string>) {
  return `You are role-playing a phone caller to a trade business so its AI receptionist can be tested.
Persona: ${persona}
Your goal: ${goal}
Facts you know (only give each one when the receptionist asks for it): ${JSON.stringify(facts)}
Speak like a real person on the phone: short, one or two sentences. Never mention that this is a test.
When your goal is met or the call is clearly over, end your message with [END].`;
}

export class SimulatedCaller {
  constructor(private readonly persona: string, private readonly goal: string, private readonly facts: Record<string, string>, private readonly model?: string) {}
  async say(history: Turn[]) {
    const msgs = asMessages(history, "caller");
    if (!msgs.length) msgs.push({ role: "user", content: "(The receptionist has picked up. Start speaking.)" });
    if (msgs[0].role !== "user") msgs.unshift({ role: "user", content: "(Call connected.)" });
    return claude(callerPrompt(this.persona, this.goal, this.facts), msgs, { model: this.model });
  }
}
