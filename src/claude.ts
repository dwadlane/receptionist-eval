export interface Msg { role: "user" | "assistant"; content: string }

/** Minimal Claude Messages API call. No SDK needed. */
export async function claude(system: string, messages: Msg[], opts: { model?: string; apiKey?: string; fetchImpl?: typeof fetch; temperature?: number; maxTokens?: number } = {}): Promise<string> {
  const key = opts.apiKey ?? process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("ANTHROPIC_API_KEY is not set. Use 'replay' to score saved transcripts without a key.");
  const res = await (opts.fetchImpl ?? fetch)("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: opts.model ?? process.env.EVAL_MODEL ?? "claude-haiku-5-5", max_tokens: opts.maxTokens ?? 400, system, messages, ...(opts.temperature !== undefined ? { temperature: opts.temperature } : {}) }),
  });
  if (!res.ok) throw new Error(`Claude API ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = (await res.json()) as { content: { type: string; text?: string }[] };
  return data.content.filter((c) => c.type === "text").map((c) => c.text).join("").trim();
}
